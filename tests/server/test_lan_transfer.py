import asyncio
import os
import sqlite3
import sys
import threading
import time
from collections.abc import Iterator
from pathlib import Path
from unittest.mock import patch

import httpx
import pytest
from fastapi.testclient import TestClient
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
from mtools.bootstrap.app import create_app
from mtools.bootstrap.config import Settings
from mtools.contracts.models import AppError
from mtools.platform.invocation import actor
from mtools.platform.media_workspace import MediaWorkspace
from mtools.tools.tool_lan_transfer import service as module
from mtools.tools.tool_lan_transfer.schemas import LanFileRegistration, LanRef, LanStart
from mtools.tools.tool_lan_transfer.service import LanTransferService
from pydantic import ValidationError


@pytest.fixture
def lan(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[LanTransferService]:
    monkeypatch.setattr(module, "private_ip", lambda ip: str(ip) == "127.0.0.1")
    service = LanTransferService(MediaWorkspace(tmp_path))
    token = actor.set("ui:test")
    try:
        yield service
    finally:
        service.close()
        actor.reset(token)


def start(lan: LanTransferService, path: Path) -> str:
    file = lan.register(LanFileRegistration(path=str(path)), "ui:test")
    return lan.start(
        LanStart.model_validate(
            {
                "file_id": file.file_id,
                "bind_ip": "127.0.0.1",
                "peer_ip": "127.0.0.1",
                "allow_unencrypted": True,
            }
        )
    ).transfer_id


def test_download_resume_and_security(lan: LanTransferService, tmp_path: Path) -> None:
    path = tmp_path / "中文 (测试).zip"
    path.write_bytes(bytes(range(256)) * 8192)
    reference = LanRef(transfer_id=start(lan, path))
    value = lan.status(reference)
    with httpx.Client(trust_env=False) as client:
        head = client.head(value.download_url)
        assert (
            head.status_code == 200 and int(head.headers["content-length"]) == path.stat().st_size
        )
        assert "filename*=UTF-8''" in head.headers["content-disposition"]
        full = client.get(value.download_url)
        assert full.content == path.read_bytes()
        partial = client.get(value.download_url, headers={"Range": "bytes=100-199"})
        assert partial.status_code == 206 and partial.content == path.read_bytes()[100:200]
        suffix = client.get(value.download_url, headers={"Range": "bytes=-4"})
        assert suffix.content == path.read_bytes()[-4:]
        resumed = client.get(value.download_url, headers={"Range": "bytes=100-"})
        assert full.content[:100] + resumed.content == full.content
        invalid = client.get(value.download_url, headers={"Range": "bytes=0-1,4-5"})
        assert invalid.status_code == 416
        assert client.get(value.download_url, headers={"Host": "evil.invalid"}).status_code == 404
        assert (
            client.get(value.download_url, headers={"Origin": "http://evil.invalid"}).status_code
            == 404
        )
        assert client.get(value.download_url.replace("/download", "/../secret")).status_code == 404
        assert (
            client.get(value.download_url, headers={"Range": "bytes=999999999999-"}).status_code
            == 416
        )
        fallback = client.get(
            value.download_url, headers={"Range": "bytes=1-4", "If-Range": '"old"'}
        )
        assert fallback.status_code == 200 and fallback.content == full.content
    assert lan.status(reference).bytes_sent >= path.stat().st_size
    assert lan.stop(reference).status == "stopped"
    assert lan.stop(reference).status == "stopped"
    with pytest.raises(httpx.ConnectError), httpx.Client(trust_env=False) as client:
        client.get(value.download_url)
    assert path.read_bytes() == full.content


def test_sparse_large_file_and_expiry(lan: LanTransferService, tmp_path: Path) -> None:
    path = tmp_path / "large.zip"
    with path.open("wb") as stream:
        stream.seek(5 * 1024**3)
        stream.write(b"TAIL")
    reference = LanRef(transfer_id=start(lan, path))
    value = lan.status(reference)
    with httpx.Client(trust_env=False) as client:
        assert int(client.head(value.download_url).headers["content-length"]) == 5 * 1024**3 + 4
        assert client.get(value.download_url, headers={"Range": "bytes=-4"}).content == b"TAIL"
        transfer = lan.require(reference)
        transfer.expires = time.time() - 1
        assert client.get(value.download_url).status_code == 404
        lan.finish(transfer, "expired")
        assert lan.status(reference).status == "expired"
    assert transfer.stream.closed


def test_ownership_source_change_and_peer(lan: LanTransferService, tmp_path: Path) -> None:
    path = tmp_path / "file.zip"
    path.write_bytes(b"original")
    reference = LanRef(transfer_id=start(lan, path))
    transfer = lan.require(reference)
    transfer.peer = "127.0.0.2"
    with (
        pytest.raises((httpx.RemoteProtocolError, httpx.ReadError)),
        httpx.Client(trust_env=False) as client,
    ):
        client.get(transfer.snapshot().download_url)
    transfer.peer = "127.0.0.1"
    token = actor.set("ui:other")
    try:
        with pytest.raises(AppError, match="找不到此传输"):
            lan.status(reference)
    finally:
        actor.reset(token)
    path.write_bytes(b"modified-source")
    with httpx.Client(trust_env=False) as client:
        assert client.get(transfer.snapshot().download_url).status_code == 409


def test_paths_empty_file_and_limits(lan: LanTransferService, tmp_path: Path) -> None:
    for value in ("relative.zip", "//server/share.zip", str(tmp_path)):
        with pytest.raises(AppError):
            lan.register(LanFileRegistration(path=value), "ui:test")
    path = tmp_path / "empty.zip"
    path.touch()
    reference = LanRef(transfer_id=start(lan, path))
    with httpx.Client(trust_env=False) as client:
        response = client.get(lan.status(reference).download_url)
        assert response.status_code == 200 and response.content == b""
        assert (
            client.get(
                lan.status(reference).download_url, headers={"Range": "bytes=0-"}
            ).status_code
            == 416
        )
    for _ in range(3):
        start(lan, path)
    with pytest.raises(AppError, match="最多同时"):
        start(lan, path)


def test_http_contract_and_disabled(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(module, "private_ip", lambda ip: str(ip) == "127.0.0.1")
    path = tmp_path / "file.zip"
    path.write_bytes(b"contract")
    with TestClient(
        create_app(Settings(data_dir=tmp_path / "app")), base_url="http://127.0.0.1:8000"
    ) as client:
        assert (
            client.post("/api/v1/tools/lan-transfer/files", json={"path": str(path)}).status_code
            == 401
        )
        session = client.post("/api/v1/session", headers={"Origin": "http://127.0.0.1:8000"})
        client.headers["X-CSRF-Token"] = session.json()["csrf_token"]
        file = client.post("/api/v1/tools/lan-transfer/files", json={"path": str(path)})
        assert file.status_code == 201
        arguments = {
            "file_id": file.json()["file_id"],
            "bind_ip": "127.0.0.1",
            "peer_ip": "127.0.0.1",
        }
        url = "/api/v1/tools/lan-transfer/operations/start/execute"
        assert (
            client.post(url, json={"contract_version": 1, "parameters": arguments}).status_code
            == 422
        )
        arguments["allow_unencrypted"] = True
        started = client.post(url, json={"contract_version": 1, "parameters": arguments})
        assert started.status_code == 200
        assert "path" not in started.json()
        with httpx.Client(trust_env=False) as receiver:
            assert receiver.get(started.json()["download_url"]).content == b"contract"
        body = {"contract_version": 1, "parameters": {"transfer_id": started.json()["transfer_id"]}}
        stopped = client.post("/api/v1/tools/lan-transfer/operations/stop/execute", json=body)
        assert stopped.json()["status"] == "stopped"
    for mode, disabled in (("docker-web", []), ("source-web", ["lan-transfer"])):
        with TestClient(
            create_app(Settings(data_dir=tmp_path / mode, mode=mode, disabled_tools=disabled)),
            base_url="http://127.0.0.1:8000",
        ) as client:
            session = client.post("/api/v1/session", headers={"Origin": "http://127.0.0.1:8000"})
            client.headers["X-CSRF-Token"] = session.json()["csrf_token"]
            assert client.get("/api/v1/tools/lan-transfer").json()["status"] != "available"
            assert (
                client.post(
                    "/api/v1/tools/lan-transfer/files", json={"path": str(path)}
                ).status_code
                == 503
            )


def test_mcp_direct_reference_and_path_calls(tmp_path: Path) -> None:
    async def exercise() -> None:
        media = MediaWorkspace(tmp_path)
        service = LanTransferService(media)
        path = tmp_path / "中文.zip"
        path.write_bytes(b"mcp")
        file = service.register(
            LanFileRegistration(path=str(path), shared_with_ai=False), "ui:test"
        )
        env = {**os.environ, "MTOOLS_DATA_DIR": str(tmp_path)}
        async with stdio_client(
            StdioServerParameters(
                command=sys.executable,
                args=[
                    "-c",
                    "import sys; import mtools.tools.tool_lan_transfer.service as s; "
                    "s.private_ip=lambda ip: str(ip)=='127.0.0.1'; "
                    "from mtools.bootstrap.cli import main; sys.argv=['mtools','mcp']; main()",
                ],
                env=env,
            )
        ) as (reader, writer):
            async with ClientSession(reader, writer) as session:
                initialization = await session.initialize()
                assert (
                    initialization.instructions
                    and "无需在 MTools 中二次审批" in initialization.instructions
                )
                names = {tool.name for tool in (await session.list_tools()).tools}
                assert {
                    f"mtools_lan_transfer__{op}_v1" for op in ("start", "status", "stop")
                } <= names
                missing = await session.call_tool(
                    "mtools_lan_transfer__status_v1", {"transfer_id": "0" * 32}
                )
                assert missing.isError and "LAN_TRANSFER_NOT_FOUND" in str(missing)
                arguments = {
                    "file_id": file.file_id,
                    "bind_ip": "127.0.0.1",
                    "peer_ip": "127.0.0.1",
                    "allow_unencrypted": True,
                }
                called = await session.call_tool("mtools_lan_transfer__start_v1", arguments)
                assert not called.isError and called.structuredContent
                transfer_id = called.structuredContent["transfer_id"]
                with httpx.Client(trust_env=False) as receiver:
                    assert receiver.get(called.structuredContent["download_url"]).content == b"mcp"
                status = await session.call_tool(
                    "mtools_lan_transfer__status_v1", {"transfer_id": transfer_id}
                )
                assert not status.isError and status.structuredContent
                assert status.structuredContent["status"] == "active"
                stopped = await session.call_tool(
                    "mtools_lan_transfer__stop_v1", {"transfer_id": transfer_id}
                )
                assert not stopped.isError and stopped.structuredContent
                assert stopped.structuredContent["status"] == "stopped"
                path_arguments = {
                    "source_path": str(path),
                    "bind_ip": "127.0.0.1",
                    "peer_ip": "127.0.0.1",
                    "allow_unencrypted": True,
                }
                path_called = await session.call_tool(
                    "mtools_lan_transfer__start_v1", path_arguments
                )
                assert not path_called.isError and path_called.structuredContent
                with httpx.Client(trust_env=False) as receiver:
                    assert (
                        receiver.get(path_called.structuredContent["download_url"]).content
                        == b"mcp"
                    )
                missing_args = {**path_arguments, "source_path": str(tmp_path / "missing.zip")}
                missing = await session.call_tool("mtools_lan_transfer__start_v1", missing_args)
                assert missing.isError and "SOURCE_MISSING" in str(missing)
        service.close()

    asyncio.run(exercise())


def test_real_expiry_timer(
    lan: LanTransferService, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    timer = threading.Timer
    monkeypatch.setattr(
        threading, "Timer", lambda interval, callback, args: timer(0.02, callback, args)
    )
    path = tmp_path / "expiry.zip"
    path.write_bytes(b"expiry")
    reference = LanRef(transfer_id=start(lan, path))
    transfer = lan.require(reference)
    assert transfer.timer
    transfer.timer.join(timeout=3)
    assert not transfer.timer.is_alive()
    assert lan.status(reference).status == "expired"
    assert transfer.stream.closed


def test_optional_initialization_failure(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    def fail(media: MediaWorkspace) -> None:
        raise sqlite3.DatabaseError("fixture corrupted database")

    monkeypatch.setattr(module, "LanTransferService", fail)
    with TestClient(
        create_app(Settings(data_dir=tmp_path)), base_url="http://127.0.0.1:8000"
    ) as client:
        session = client.post("/api/v1/session", headers={"Origin": "http://127.0.0.1:8000"})
        client.headers["X-CSRF-Token"] = session.json()["csrf_token"]
        assert client.get("/health/ready").status_code == 200
        assert client.get("/api/v1/tools/lan-transfer").json()["status"] == "unavailable"
        assert client.get("/api/v1/tools/json-formatter").json()["status"] == "available"


def test_local_path_contract_without_file_probe(tmp_path: Path) -> None:
    common = {
        "bind_ip": "192.168.1.2",
        "peer_ip": "192.168.1.3",
        "allow_unencrypted": True,
    }
    with patch.object(Path, "stat", side_effect=AssertionError("probe before approval")):
        accepted = LanStart.model_validate({**common, "source_path": str(tmp_path / "中文.zip")})
        assert accepted.source_path and accepted.file_id is None
        assert LanStart.model_validate({**common, "file_id": "a" * 32}).source_path is None
        for source in (
            {},
            {"file_id": "a" * 32, "source_path": str(tmp_path / "x.zip")},
            {"source_path": "relative.zip"},
            {"source_path": "//server/share.zip"},
            {"source_path": "\\\\server\\share.zip"},
            {"source_path": ""},
            {"source_path": str(tmp_path / "x.zip"), "allow_unencrypted": False},
        ):
            with pytest.raises(ValidationError):
                LanStart.model_validate({**common, **source})


def test_direct_path_download_and_reference_compatibility(
    lan: LanTransferService, tmp_path: Path
) -> None:
    path = tmp_path / "本机文件.zip"
    path.write_bytes(b"local path download")
    direct = lan.start(
        LanStart.model_validate(
            {
                "source_path": str(path),
                "bind_ip": "127.0.0.1",
                "peer_ip": "127.0.0.1",
                "allow_unencrypted": True,
            }
        )
    )
    with httpx.Client(trust_env=False) as receiver:
        assert receiver.get(direct.download_url).content == path.read_bytes()
    assert lan.stop(LanRef(transfer_id=direct.transfer_id)).status == "stopped"
    reference = LanRef(transfer_id=start(lan, path))
    assert lan.status(reference).status == "active"
