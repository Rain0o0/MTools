import ctypes
import hashlib
import os
import stat
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
from xml.parsers.expat import ExpatError
from zipfile import BadZipFile, ZipFile

from mtools.adapters.drop_image import local_path
from mtools.adapters.drop_office import PROGRAM, install_office, writer_pdf
from mtools.adapters.drop_office import VERSION as OFFICE_VERSION

VERSION = "2.7.0"
ARCHIVE_NAME = f"Filee-{VERSION}-win-Portable.zip"
ARCHIVE_SIZE = 179_648_491
ARCHIVE_HASH = "54eeaeca7fba17de06acb259e7977e60d15954c42acb74f80282589baac6ca0c"
DOWNLOADS = (
    f"https://dl.filee.sh/{VERSION}/{ARCHIVE_NAME}",
    f"https://github.com/KnifeLemon/Filee/releases/download/v{VERSION}/{ARCHIVE_NAME}",
)
DOWNLOAD_HOSTS = {"dl.filee.sh", "github.com", "release-assets.githubusercontent.com"}
OUTPUTS = {
    ".dwg": {"pdf"},
    ".dxf": {"pdf"},
    ".docx": {"pdf"},
    ".pdf": {"png", "docx"},
}


class OfficialRedirects(HTTPRedirectHandler):
    """Allow redirects only to the publisher and GitHub release storage."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):  # type: ignore[no-untyped-def]
        url = urlsplit(newurl)
        if (
            url.scheme != "https"
            or url.hostname not in DOWNLOAD_HOSTS
            or url.port not in (None, 443)
            or url.username is not None
            or url.password is not None
        ):
            raise ValueError("Filee 下载地址不受信任")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def download_archive(destination: Path) -> None:
    """Download and verify the pinned release before allowing any extraction."""
    opener = build_opener(OfficialRedirects())
    for url in DOWNLOADS:
        try:
            total = 0
            hasher = hashlib.sha256()
            request = Request(url, headers={"User-Agent": "MTools/Filee-component"})
            with opener.open(request, timeout=25) as response, destination.open("wb") as output:
                while data := response.read(1024 * 1024):
                    total += len(data)
                    if total > ARCHIVE_SIZE:
                        raise ValueError("Filee 下载大小与官方发布不符")
                    hasher.update(data)
                    output.write(data)
        except OSError:
            continue
        if total != ARCHIVE_SIZE or hasher.hexdigest() != ARCHIVE_HASH:
            raise ValueError("Filee 下载校验失败，未执行任何程序")
        return
    raise ValueError("无法连接 Filee 官方下载源，未安装组件。请稍后再试。")


def install_component(component: Path) -> Path:
    """Stage the verified portable runtime, publishing it only when complete."""
    executable = component / "filee-cli.exe"
    component.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix=".filee-setup-", dir=component.parent) as folder:
        work = Path(folder)
        download_archive(work / "filee.zip")
        staged = work / "runtime"
        with ZipFile(work / "filee.zip") as archive:
            entries = archive.infolist()
            if len(entries) > 8_000 or sum(entry.file_size for entry in entries) > 2_000_000_000:
                raise ValueError("Filee 压缩包结构不符合预期")
            for entry in entries:
                path = Path(entry.filename)
                if (
                    path.is_absolute()
                    or path.drive
                    or ".." in path.parts
                    or ":" in entry.filename
                    or stat.S_ISLNK(entry.external_attr >> 16)
                ):
                    raise ValueError("Filee 压缩包包含不安全路径")
            archive.extractall(staged)
        candidates = list(staged.rglob("filee-cli.exe"))
        if len(candidates) != 1:
            raise ValueError("官方包缺少 Filee 命令行组件")
        runtime = candidates[0].parent
        try:
            runtime.rename(component)
        except FileExistsError:
            if not executable.is_file():
                raise
    return executable


def publish_output(temporary: Path, target: Path) -> Path:
    """Move a complete file into the destination without replacing an existing one."""
    index = 0
    while True:
        name = temporary.name if index == 0 else f"{temporary.stem} ({index}){temporary.suffix}"
        output = target / name
        try:
            temporary.rename(output)
            return output
        except FileExistsError:
            index += 1


def convert_local(executable: Path, source: Path, target: Path, output_format: str) -> list[Path]:
    """Call the original Filee conversion pipeline and publish only successful outputs."""
    source = local_path(source)
    if not source.is_file() or output_format not in OUTPUTS.get(source.suffix.lower(), ()):
        raise ValueError("不支持此文件的转换，或文件已经是目标格式")
    with TemporaryDirectory(prefix=".mtools-filee-", dir=target) as folder:
        work = Path(folder)
        completed = subprocess.run(
            [str(executable), "convert", str(source), "--to", output_format, "-o", str(work)],
            cwd=executable.parent,
            stdin=subprocess.DEVNULL,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
            check=False,
        )
        if completed.returncode:
            raise ValueError("Filee 未能完成转换。请检查文件能否正常打开，且未加密。")
        outputs = sorted(
            path
            for path in work.rglob(f"*.{output_format}")
            if path.is_file() and not path.is_symlink() and path.resolve().is_relative_to(work)
        )
        if not outputs:
            raise ValueError("Filee 未生成目标格式的文件")
        return [publish_output(path, target) for path in outputs]


def main(output_format: str, target: Path, sources: list[Path]) -> None:
    """Handle a Windows Explorer request without starting a persistent Filee process."""
    if os.name != "nt":
        raise SystemExit(1)
    message = ctypes.windll.user32.MessageBoxW
    try:
        target = local_path(target)
        if (
            not target.is_dir()
            or not sources
            or any(
                output_format not in OUTPUTS.get(source.suffix.lower(), ()) for source in sources
            )
        ):
            raise ValueError("请选用受支持的本机文件和目标文件夹")
        sources = [local_path(source) for source in sources]
        if not all(source.is_file() for source in sources):
            raise ValueError("请选择本机文件")
        errors: list[str] = []
        word_sources = [
            source
            for source in sources
            if output_format == "pdf" and source.suffix.lower() == ".docx"
        ]
        components = Path(os.environ["LOCALAPPDATA"]) / "MTools" / "optional-components"
        if word_sources:
            office = components / f"libreoffice-{OFFICE_VERSION}"
            writer = office / PROGRAM
            if not writer.is_file():
                choice = message(
                    None,
                    "安装 LibreOffice 转换组件（约 376 MB）？",
                    "MTools",
                    0x00040000 | 0x100 | 0x20 | 0x4,
                )
                if choice != 6:
                    return
                writer = install_office(office)
            for source in word_sources:
                try:
                    with TemporaryDirectory(
                        prefix=".mtools-writer-", dir=target, ignore_cleanup_errors=True
                    ) as folder:
                        publish_output(writer_pdf(writer, source, Path(folder)), target)
                except (OSError, ValueError, BadZipFile, ExpatError) as exc:
                    errors.append(f"{source.name}: {exc}")
            sources = [source for source in sources if source not in word_sources]
        if not sources:
            if errors:
                raise ValueError("\n".join(errors[:8]))
            return
        component = components / f"filee-{VERSION}"
        executable = component / "filee-cli.exe"
        if not executable.is_file():
            choice = message(
                None,
                "安装 Filee 转换组件（约 180 MB）？",
                "MTools",
                0x00040000 | 0x100 | 0x20 | 0x4,
            )
            if choice != 6:
                if errors:
                    raise ValueError("\n".join(errors[:8]))
                return
            executable = install_component(component)
        for source in sources:
            try:
                convert_local(executable, source, target, output_format)
            except (OSError, ValueError) as exc:
                errors.append(f"{source.name}: {exc}")
        if errors:
            raise ValueError("\n".join(errors[:8]))
    except (OSError, ValueError, BadZipFile) as exc:
        message(None, str(exc), "MTools 转换失败", 0x00040000 | 0x10)
        raise SystemExit(1) from exc
