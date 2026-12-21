"""Install pinned, optional CPU assets and run the isolated cutout worker."""

import hashlib
import json
import platform
import shutil
import stat
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from http.client import HTTPMessage
from importlib.resources import files
from pathlib import Path, PurePosixPath
from typing import IO, cast
from zipfile import BadZipFile, ZipFile

from mtools.adapters.media_process import process_options
from mtools.contracts.image_cutout import CutoutEnvironment
from mtools.contracts.models import AppError

MODEL_SHA = "309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8"
MODEL_SIZE = 4_574_861
MODEL_URLS = (
    "https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx",
    "https://huggingface.co/edgetools/u2netp/resolve/main/u2netp.onnx",
)
ALLOWED_HOSTS = {
    "files.pythonhosted.org",
    "github.com",
    "release-assets.githubusercontent.com",
    "objects.githubusercontent.com",
    "huggingface.co",
    "cdn-lfs.huggingface.co",
    "us.aws.cdn.hf.co",
}
MODEL_NAME = "u2netp.onnx"
ENGINE_REVISION = "ort-1.31.0-numpy-2.4.6-cp313-v1"
LockedAsset = tuple[str, int, str]


def component_key() -> str:
    """Match the embedded Python ABI and supported component wheels."""
    if sys.version_info[:2] != (3, 13):
        return ""
    machine = platform.machine().lower()
    if sys.platform == "win32" and machine in ("amd64", "x86_64"):
        return "windows-x64"
    if sys.platform.startswith("linux"):
        if machine in ("amd64", "x86_64"):
            return "linux-x64"
        if machine in ("arm64", "aarch64"):
            return "linux-arm64"
    return ""


def permitted_download(url: str) -> bool:
    """Only download the declared assets over HTTPS, including their official CDNs."""
    parts = urllib.parse.urlsplit(url)
    host = parts.hostname or ""
    return (
        parts.scheme == "https"
        and not parts.username
        and parts.port in (None, 443)
        and (host in ALLOWED_HOSTS or host.endswith(".xethub.hf.co"))
    )


class AssetRedirects(urllib.request.HTTPRedirectHandler):
    def redirect_request(
        self,
        req: urllib.request.Request,
        fp: IO[bytes],
        code: int,
        msg: str,
        headers: HTTPMessage,
        newurl: str,
    ) -> urllib.request.Request | None:
        if not permitted_download(newurl):
            raise ValueError("unexpected asset redirect")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def check_active(cancel: threading.Event, deadline: float) -> None:
    if cancel.is_set():
        raise AppError(409, "JOB_CANCELLED", "任务已取消")
    if time.monotonic() > deadline:
        raise AppError(504, "CUTOUT_TIMEOUT", "抠图组件操作超时，请稍后重试")


def download_asset(
    urls: tuple[str, ...],
    expected_size: int,
    digest: str,
    target: Path,
    cancel: threading.Event,
    deadline: float,
) -> None:
    """Stream a fixed-size artifact and verify it before extraction or use."""
    opener = urllib.request.build_opener(AssetRedirects())
    last_error: Exception | None = None
    for url in (*urls, *urls):
        check_active(cancel, deadline)
        if not permitted_download(url):
            raise ValueError("unexpected asset source")
        sha = hashlib.sha256()
        size = 0
        try:
            request = urllib.request.Request(url, headers={"User-Agent": "MTools optional assets"})
            with opener.open(request, timeout=12) as response, target.open("wb") as output:
                while block := response.read(262_144):
                    check_active(cancel, deadline)
                    size += len(block)
                    if size > expected_size:
                        raise ValueError("asset exceeds locked size")
                    sha.update(block)
                    output.write(block)
            if size != expected_size or sha.hexdigest() != digest:
                raise ValueError("asset does not match lock")
            return
        except (OSError, ValueError) as exc:
            last_error = exc
            target.unlink(missing_ok=True)
    raise AppError(
        503,
        "CUTOUT_DOWNLOAD_FAILED",
        "无法下载或验证抠图组件，请检查网络后重试；未启用未验证的文件。",
    ) from last_error


def unpack_wheel(wheel: Path, target: Path, cancel: threading.Event, deadline: float) -> None:
    """Extract only ordinary wheel entries under the staged runtime root."""
    with ZipFile(wheel) as archive:
        entries = archive.infolist()
        if len(entries) > 8000 or sum(item.file_size for item in entries) > 230_000_000:
            raise ValueError("oversized wheel")
        for entry in entries:
            check_active(cancel, deadline)
            name = PurePosixPath(entry.filename)
            if (
                not name.parts
                or name.is_absolute()
                or ".." in name.parts
                or ":" in entry.filename
                or "\\" in entry.filename
                or stat.S_ISLNK(entry.external_attr >> 16)
            ):
                raise ValueError("unexpected wheel entry")
            if entry.is_dir() or name.parts[0].endswith(".data"):
                continue
            path = target.joinpath(*name.parts)
            path.parent.mkdir(parents=True, exist_ok=True)
            with archive.open(entry) as source, path.open("xb") as output:
                shutil.copyfileobj(source, output, length=262_144)


class ImageCutout:
    """Share an isolated versioned engine without adding default dependencies."""

    def __init__(self, data_dir: Path) -> None:
        self.root = data_dir / "optional-components"
        self.engine = self.root / "engines" / f"{ENGINE_REVISION}-{component_key()}"
        self.model = self.root / "models" / "u2netp" / MODEL_NAME
        self.lock = files("mtools.adapters").joinpath("cutout-wheels.json")

    def assets(self) -> list[LockedAsset]:
        return cast(
            list[LockedAsset], json.loads(self.lock.read_text("utf-8")).get(component_key(), [])
        )

    def engine_ready(self) -> bool:
        return (self.engine / ".ready").is_file()

    def model_ready(self) -> bool:
        try:
            if not self.model.is_file() or self.model.stat().st_size != MODEL_SIZE:
                return False
            with self.model.open("rb") as stream:
                return hashlib.file_digest(stream, "sha256").hexdigest() == MODEL_SHA
        except OSError:
            return False

    def environment(self) -> CutoutEnvironment:
        assets = self.assets()
        engine, model = self.engine_ready(), self.model_ready()
        message = "抠图组件已安装，图片仅在本机处理。"
        if not assets:
            message = "当前系统不支持此抠图组件。"
        elif not (engine and model):
            message = "首次使用需下载抠图组件。安装后可离线处理，图片不会上传。"
        return CutoutEnvironment(
            supported=bool(assets),
            installed=bool(assets and engine and model),
            download_bytes=(sum(a[1] for a in assets) if not engine else 0)
            + (MODEL_SIZE if assets and not model else 0),
            message=message,
        )

    def require_ready(self) -> None:
        state = self.environment()
        if not state.supported:
            raise AppError(503, "CUTOUT_UNSUPPORTED", state.message)
        if not state.installed:
            raise AppError(
                409,
                "CUTOUT_INSTALL_REQUIRED",
                "首次使用需要安装抠图组件。请先征得用户同意，再下载并重试。",
            )

    def install(self, cancel: threading.Event) -> None:
        """Publish verified assets only after a successful local CPU probe."""
        assets = self.assets()
        if not assets:
            raise AppError(503, "CUTOUT_UNSUPPORTED", "当前系统不支持此抠图组件。")
        if self.engine_ready() and self.model_ready():
            return
        deadline = time.monotonic() + 600
        self.root.mkdir(parents=True, exist_ok=True)
        try:
            with tempfile.TemporaryDirectory(prefix="cutout-", dir=self.root) as directory:
                stage = Path(directory)
                engine = self.engine
                if not self.engine_ready():
                    engine = stage / "engine"
                    engine.mkdir()
                    for url, size, digest in assets:
                        wheel = stage / "asset.whl"
                        download_asset((url,), size, digest, wheel, cancel, deadline)
                        unpack_wheel(wheel, engine, cancel, deadline)
                        wheel.unlink()
                model = self.model
                if not self.model_ready():
                    model = stage / MODEL_NAME
                    download_asset(MODEL_URLS, MODEL_SIZE, MODEL_SHA, model, cancel, deadline)
                self.worker([str(engine), str(model)], cancel, deadline)
                check_active(cancel, deadline)
                if model != self.model:
                    self.model.parent.mkdir(parents=True, exist_ok=True)
                    model.replace(self.model)
                if engine != self.engine:
                    self.engine.parent.mkdir(parents=True, exist_ok=True)
                    (engine / ".ready").touch()
                    engine.rename(self.engine)
        except (OSError, ValueError, BadZipFile) as exc:
            raise AppError(
                503, "CUTOUT_INSTALL_FAILED", "安装抠图组件失败，请检查磁盘和权限后重试。"
            ) from exc

    def run(self, source: Path, output: Path, cancel: threading.Event) -> None:
        self.require_ready()
        self.worker(
            [str(self.engine), str(self.model), str(source), str(output)],
            cancel,
            float("inf"),
        )

    def worker(self, args: list[str], cancel: threading.Event, deadline: float) -> None:
        check_active(cancel, deadline)
        command = (
            [sys.executable, "_cutout-worker", *args]
            if getattr(sys, "frozen", False)
            else [sys.executable, "-I", str(Path(__file__).with_name("cutout_worker.py")), *args]
        )
        try:
            with subprocess.Popen(
                command,
                stdin=subprocess.DEVNULL,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                **process_options(),
            ) as child:
                try:
                    while child.poll() is None:
                        cancel.wait(0.1)
                        check_active(cancel, deadline)
                    if child.returncode:
                        raise AppError(
                            422,
                            "CUTOUT_FAILED",
                            "抠图组件未能处理，请换一张清晰的 PNG、JPG 或 WebP 图片后重试。"
                            if len(args) == 4
                            else "抠图组件无法启动，请检查系统兼容性后重试。",
                        )
                finally:
                    if child.poll() is None:
                        child.kill()
                        child.wait(timeout=5)
        except OSError as exc:
            raise AppError(503, "CUTOUT_WORKER_FAILED", "无法启动抠图进程。") from exc
