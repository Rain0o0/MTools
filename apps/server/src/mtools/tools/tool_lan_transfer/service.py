import hashlib
import json
import os
import re
import secrets
import socket
import sqlite3
import stat
import threading
import time
from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import dataclass, field
from datetime import UTC, datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from ipaddress import IPv4Address, IPv4Network
from pathlib import Path
from typing import BinaryIO, Literal
from urllib.parse import quote
from uuid import uuid4

from mtools.contracts.models import AppError
from mtools.platform.invocation import actor
from mtools.platform.media_workspace import MediaWorkspace
from mtools.tools.tool_lan_transfer.schemas import (
    LanFile,
    LanFileRegistration,
    LanRef,
    LanStart,
    LanTransfer,
)

PRIVATE_NETWORKS = tuple(
    IPv4Network(value) for value in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16")
)


def private_ip(address: IPv4Address) -> bool:
    return any(address in network for network in PRIVATE_NETWORKS)


@dataclass
class Source:
    info: LanFile
    owner: str
    path: Path
    signature: tuple[int, int, int, int]


def signature(value: os.stat_result) -> tuple[int, int, int, int]:
    return value.st_dev, value.st_ino, value.st_size, value.st_mtime_ns


@dataclass
class Transfer:
    source: Source
    owner: str
    token: str
    address: str
    peer: str
    expires: float
    stream: BinaryIO
    transfer_id: str = field(default_factory=lambda: uuid4().hex)
    status: Literal["active", "stopped", "expired"] = "active"
    bytes_sent: int = 0
    active_downloads: int = 0
    lock: threading.RLock = field(default_factory=threading.RLock)
    io_lock: threading.Lock = field(default_factory=threading.Lock)
    server: ThreadingHTTPServer | None = None
    timer: threading.Timer | None = None

    def snapshot(self) -> LanTransfer:
        with self.lock:
            port = self.server.server_port if self.server else 0
            return LanTransfer(
                transfer_id=self.transfer_id,
                name=self.source.info.name,
                size=self.source.info.size,
                download_url=f"http://{self.address}:{port}/{self.token}/download",
                peer_ip=self.peer,
                expires_at=datetime.fromtimestamp(self.expires, UTC),
                status=self.status,
                bytes_sent=self.bytes_sent,
                active_downloads=self.active_downloads,
            )


class DownloadServer(ThreadingHTTPServer):
    """限制并行连接数量，避免下载请求创建无界线程。"""

    daemon_threads = True
    block_on_close = False
    request_queue_size = 4

    def __init__(self, transfer: Transfer) -> None:
        self.transfer = transfer
        self.slots = threading.BoundedSemaphore(4)
        super().__init__((transfer.address, 0), DownloadHandler)

    def verify_request(
        self, request: socket.socket | tuple[bytes, socket.socket], client_address: tuple[str, int]
    ) -> bool:
        return client_address[0] == self.transfer.peer and self.slots.acquire(blocking=False)

    def process_request_thread(
        self, request: socket.socket | tuple[bytes, socket.socket], client_address: tuple[str, int]
    ) -> None:
        try:
            super().process_request_thread(request, client_address)
        finally:
            self.slots.release()


class DownloadHandler(BaseHTTPRequestHandler):
    """只提供选中文件，校验接收 IP、Host、口令、有效期及单段续传。"""

    server: DownloadServer
    timeout = 10

    def log_message(self, format: str, *args: object) -> None:
        pass

    def do_HEAD(self) -> None:
        self.download(head=True)

    def do_GET(self) -> None:
        self.download(head=False)

    def download(self, *, head: bool) -> None:
        transfer = self.server.transfer
        expected_host = f"{transfer.address}:{self.server.server_port}"
        with transfer.lock:
            active = transfer.status == "active" and time.time() < transfer.expires
        if (
            not active
            or self.headers.get("Host") != expected_host
            or self.headers.get("Origin") is not None
            or not secrets.compare_digest(self.path, f"/{transfer.token}/download")
        ):
            self.send_error(404)
            return
        try:
            if signature(os.fstat(transfer.stream.fileno())) != transfer.source.signature:
                self.send_error(409, "Source changed")
                return
        except (OSError, ValueError):
            self.send_error(410)
            return
        size = transfer.source.info.size
        etag = '"' + hashlib.sha256(str(transfer.source.signature).encode()).hexdigest() + '"'
        start, end = 0, size - 1
        requested = None if head else self.headers.get("Range")
        if self.headers.get("If-Range", etag) != etag:
            requested = None
        if requested:
            match = re.fullmatch(r"bytes=(\d{0,20})-(\d{0,20})", requested)
            if match and (match[1] or match[2]):
                if match[1]:
                    start = int(match[1])
                    end = min(int(match[2]), end) if match[2] else end
                else:
                    length = int(match[2])
                    start = max(0, size - length)
                    if length == 0:
                        start = size
            else:
                start = size
            if start > end or start >= size:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{size}")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
        self.send_response(206 if requested else 200)
        self.send_header("Content-Type", "application/octet-stream")
        self.send_header("Content-Length", str(max(0, end - start + 1)))
        self.send_header(
            "Content-Disposition",
            "attachment; filename*=UTF-8''" + quote(transfer.source.info.name, safe=""),
        )
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("ETag", etag)
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        if requested:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.end_headers()
        if head:
            return
        with transfer.lock:
            transfer.active_downloads += 1
        try:
            offset = start
            while offset <= end:
                with transfer.lock:
                    if transfer.status != "active" or time.time() >= transfer.expires:
                        break
                with transfer.io_lock:
                    transfer.stream.seek(offset)
                    block = transfer.stream.read(min(1024 * 1024, end - offset + 1))
                if not block:
                    break
                self.wfile.write(block)
                offset += len(block)
                with transfer.lock:
                    transfer.bytes_sent += len(block)
        except (OSError, ValueError):
            pass
        finally:
            with transfer.lock:
                transfer.active_downloads -= 1


class LanTransferService:
    """管理实例内的只读文件引用、短期监听器与会话所有权。"""

    def __init__(self, media: MediaWorkspace) -> None:
        self.media = media
        self.database = media.root.parent / "lan-transfer.sqlite3"
        with self.connect() as db:
            db.execute(
                "CREATE TABLE IF NOT EXISTS sources (id TEXT PRIMARY KEY, info TEXT, "
                "owner TEXT, path TEXT, signature TEXT, created REAL)"
            )
            db.execute("DELETE FROM sources WHERE created < ?", (time.time() - 86400,))
        self.transfers: dict[str, Transfer] = {}
        self.lock = threading.RLock()
        self.closed = False

    @contextmanager
    def connect(self) -> Iterator[sqlite3.Connection]:
        db = sqlite3.connect(self.database, timeout=5)
        db.row_factory = sqlite3.Row
        try:
            with db:
                yield db
        finally:
            db.close()

    def register(self, parameters: LanFileRegistration, owner: str) -> LanFile:
        value = parameters.path
        path = Path(value)
        if not path.is_absolute() or value.startswith(("\\\\", "//")) or ":" in value[2:]:
            raise AppError(422, "INVALID_LOCAL_PATH", "只接受本机绝对文件路径")
        try:
            path = path.resolve(strict=True)
            if str(path).startswith(("\\\\", "//")):
                raise OSError("network path")
            info = path.stat()
            if not stat.S_ISREG(info.st_mode):
                raise OSError("not a regular file")
        except (OSError, ValueError) as exc:
            raise AppError(422, "SOURCE_MISSING", "无法读取所选文件，请检查路径及权限") from exc
        file = LanFile(
            file_id=uuid4().hex,
            name=path.name,
            size=info.st_size,
            shared_with_ai=parameters.shared_with_ai,
        )
        with self.lock:
            with self.connect() as db:
                db.execute("DELETE FROM sources WHERE created < ?", (time.time() - 86400,))
                count = db.execute("SELECT count(*) FROM sources").fetchone()[0]
            if self.closed or count >= 128:
                raise AppError(429, "LAN_FILE_LIMIT", "文件引用已满，请等待旧引用到期后重试")
            with self.connect() as db:
                db.execute(
                    "INSERT INTO sources VALUES (?,?,?,?,?,?)",
                    (
                        file.file_id,
                        file.model_dump_json(),
                        owner,
                        str(path),
                        json.dumps(signature(info)),
                        time.time(),
                    ),
                )
        return file

    def start(self, parameters: LanStart) -> LanTransfer:
        owner = actor.get()
        if not private_ip(parameters.bind_ip) or not private_ip(parameters.peer_ip):
            raise AppError(422, "LAN_ADDRESS_REQUIRED", "发送与接收地址必须是 RFC1918 局域网 IPv4")
        file_id = parameters.file_id
        if parameters.source_path is not None:
            file_id = self.register(LanFileRegistration(path=parameters.source_path), owner).file_id
        with self.lock:
            with self.connect() as db:
                row = db.execute(
                    "SELECT * FROM sources WHERE id=? AND created>?",
                    (
                        file_id,
                        time.time() - 86400,
                    ),
                ).fetchone()
            source = (
                Source(
                    LanFile.model_validate_json(row["info"]),
                    row["owner"],
                    Path(row["path"]),
                    tuple(json.loads(row["signature"])),
                )
                if row
                else None
            )
            if source is None or not (
                source.owner in self.media.visible_owners(owner)
                or (owner.startswith("ai:") and source.owner.startswith(("ui:", "ai:")))
            ):
                raise AppError(404, "LAN_FILE_NOT_FOUND", "文件不存在或尚未共享给此 AI 连接")
            if self.closed or sum(t.status == "active" for t in self.transfers.values()) >= 4:
                raise AppError(429, "LAN_TRANSFER_LIMIT", "最多同时开放四个下载，请先停止已有传输")
            if len(self.transfers) >= 128:
                self.transfers = {k: v for k, v in self.transfers.items() if v.status == "active"}
            try:
                stream = source.path.open("rb")
                if signature(os.fstat(stream.fileno())) != source.signature:
                    stream.close()
                    raise AppError(409, "SOURCE_CHANGED", "原文件已更改，请重新选择")
            except OSError as exc:
                raise AppError(404, "SOURCE_MISSING", "原文件已移动或不可读取") from exc
            transfer = Transfer(
                source,
                owner,
                secrets.token_urlsafe(32),
                str(parameters.bind_ip),
                str(parameters.peer_ip),
                time.time() + parameters.ttl_minutes * 60,
                stream,
            )
            try:
                server = DownloadServer(transfer)
            except OSError as exc:
                stream.close()
                raise AppError(
                    422, "LAN_BIND_FAILED", "无法监听，请填写本机真实局域网 IPv4"
                ) from exc
            transfer.server = server
            self.transfers[transfer.transfer_id] = transfer
            threading.Thread(target=server.serve_forever, daemon=True).start()
            transfer.timer = threading.Timer(
                parameters.ttl_minutes * 60, self.finish, (transfer, "expired")
            )
            transfer.timer.daemon = True
            transfer.timer.start()
            return transfer.snapshot()

    def require(self, reference: LanRef) -> Transfer:
        with self.lock:
            transfer = self.transfers.get(reference.transfer_id)
            if transfer is None or transfer.owner not in self.media.visible_owners(actor.get()):
                raise AppError(404, "LAN_TRANSFER_NOT_FOUND", "找不到此传输或无权访问")
            return transfer

    def status(self, reference: LanRef) -> LanTransfer:
        return self.require(reference).snapshot()

    def stop(self, reference: LanRef) -> LanTransfer:
        transfer = self.require(reference)
        self.finish(transfer, "stopped")
        return transfer.snapshot()

    def finish(self, transfer: Transfer, status: Literal["stopped", "expired"]) -> None:
        with transfer.lock:
            if transfer.status != "active":
                return
            transfer.status = status
            if transfer.timer:
                transfer.timer.cancel()
        if transfer.server:
            transfer.server.shutdown()
            transfer.server.server_close()
        with transfer.io_lock:
            transfer.stream.close()

    def has_active_transfers(self) -> bool:
        with self.lock:
            return any(transfer.status == "active" for transfer in self.transfers.values())

    def close(self) -> None:
        with self.lock:
            self.closed = True
            transfers = list(self.transfers.values())
        for transfer in transfers:
            self.finish(transfer, "stopped")


def create_lan_service(media: MediaWorkspace) -> LanTransferService | None:
    """可选工具初始化失败时隔离故障，不影响其他工具启动。"""
    try:
        return LanTransferService(media)
    except (OSError, sqlite3.Error):
        if media.logger:
            media.logger.warning("lan_transfer_unavailable")
        return None
