import hashlib
import json
import os
import shutil
import subprocess
import time
from collections.abc import Iterator
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from pathlib import Path
from tempfile import TemporaryDirectory, mkdtemp
from urllib.request import Request, urlopen
from xml.dom import minidom
from zipfile import ZipFile

VERSION = "26.8.3"
PACKAGE_SIZE = 376_311_808
PACKAGE_SHA256 = "0e6918c273eabbdbbd800ee0dacbbf130a14c13c2e4cec861b06dd59e015bf94"
PACKAGE_PATH = f"libreoffice/stable/{VERSION}/win/x86_64/LibreOffice_{VERSION}_Win_x86-64.msi"
MIRRORS = (
    "https://mirrors.nju.edu.cn/tdf/",
    "https://mirror-hk.koddos.net/tdf/",
    "https://mirror.twds.com.tw/tdf/",
    "https://ftp.yz.yamagata-u.ac.jp/pub/tdf/",
)
WORD_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
PROGRAM = Path("program/soffice.com")
PDF_FILTER = "pdf:writer_pdf_Export:" + json.dumps(
    {
        key: {"type": "boolean", "value": "false"}
        for key in ("ExportTrackedChanges", "ExportNotes", "ExportNotesInMargin", "IsAddStream")
    },
    separators=(",", ":"),
)


def download_installer(output: Path) -> None:
    """Use the publisher's listed mirrors and verify the complete installer."""
    chunk_size = 4 * 1024 * 1024
    with output.open("wb") as stream:
        stream.truncate(PACKAGE_SIZE)

    def fetch(start: int) -> None:
        end = min(start + chunk_size, PACKAGE_SIZE) - 1
        expected = end - start + 1
        mirror_index = start // chunk_size
        for attempt in range(len(MIRRORS) * 2):
            base = MIRRORS[(mirror_index + attempt) % len(MIRRORS)]
            url = f"{base}{PACKAGE_PATH}?mtools-part={start}"
            request = Request(
                url,
                headers={
                    "Range": f"bytes={start}-{end}",
                    "Accept-Encoding": "identity",
                    "User-Agent": "MTools/LibreOffice-component",
                },
            )
            try:
                with urlopen(request, timeout=25) as response:
                    if response.status != 206 or response.headers.get("Content-Range") != (
                        f"bytes {start}-{end}/{PACKAGE_SIZE}"
                    ):
                        continue
                    data = response.read(expected + 1)
                if len(data) != expected:
                    continue
                with output.open("r+b") as stream:
                    stream.seek(start)
                    stream.write(data)
                return
            except OSError:
                continue
        raise ValueError("LibreOffice 下载未完成，请稍后再试。")

    with ThreadPoolExecutor(max_workers=12) as pool:
        list(pool.map(fetch, range(0, PACKAGE_SIZE, chunk_size)))
    with output.open("rb") as complete:
        if hashlib.file_digest(complete, "sha256").hexdigest() != PACKAGE_SHA256:
            raise ValueError("LibreOffice 下载校验失败，未安装组件。")


def install_office(component: Path) -> Path:
    """Extract the official administrative image without a system installation."""
    component.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix=".mtools-lo-install-", dir=component.parent) as folder:
        workspace = Path(folder)
        archive = workspace / "LibreOffice.msi"
        download_installer(archive)
        extracted = workspace / "runtime"
        installer = Path(os.environ["SystemRoot"]) / "System32/msiexec.exe"
        result = subprocess.run(
            [str(installer), "/a", str(archive), "/qn", f"TARGETDIR={extracted}", "/norestart"],
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
            stdin=subprocess.DEVNULL,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=False,
        )
        if result.returncode or not (extracted / PROGRAM).is_file():
            raise ValueError("LibreOffice 组件解包失败。")
        try:
            extracted.rename(component)
        except FileExistsError:
            if not (component / PROGRAM).is_file():
                raise
    return component / PROGRAM


def writer_compatible_docx(source: Path, working_copy: Path) -> Path:
    """Treat 25% automatic line height in text boxes like Word's readable minimum."""
    entry = "word/document.xml"
    with ZipFile(source) as original:
        try:
            if original.getinfo(entry).file_size > 64 * 1024 * 1024:
                return source
            xml = original.read(entry)
        except KeyError:
            return source
        doc = minidom.parseString(xml)
        try:
            modified = False
            for box in doc.getElementsByTagNameNS(WORD_NS, "txbxContent"):
                for spacing in box.getElementsByTagNameNS(WORD_NS, "spacing"):
                    if (
                        spacing.getAttributeNS(WORD_NS, "lineRule") == "auto"
                        and spacing.getAttributeNS(WORD_NS, "line") == "60"
                    ):
                        attr = spacing.getAttributeNodeNS(WORD_NS, "line")
                        if attr is not None:
                            attr.value = "240"
                            modified = True
            if not modified:
                return source
            with ZipFile(working_copy, "w") as fixed:
                for item in original.infolist():
                    if item.filename == entry:
                        fixed.writestr(item, doc.toxml(encoding="utf-8"))
                    else:
                        with original.open(item) as src, fixed.open(item, "w") as dest:
                            while data := src.read(1024 * 1024):
                                dest.write(data)
        finally:
            doc.unlink()
    return working_copy


@contextmanager
def writer_profile() -> Iterator[Path]:
    """Keep Writer's profile outside the output folder and retry transient cleanup locks."""
    profile = Path(mkdtemp(prefix="mtools-writer-profile-"))
    try:
        yield profile
    finally:
        for delay in (0, 0.08, 0.2, 0.45):
            if delay:
                time.sleep(delay)
            try:
                shutil.rmtree(profile)
                break
            except FileNotFoundError:
                break
            except OSError:
                continue


def writer_pdf(executable: Path, source: Path, workspace: Path) -> Path:
    """Render to a staged PDF using a fresh headless Writer profile."""
    with writer_profile() as profile:
        user_profile = profile / "user"
        user_profile.mkdir(parents=True)
        (user_profile / "registrymodifications.xcu").write_text(
            '<oor:items xmlns:oor="http://openoffice.org/2001/registry">'
            '<item oor:path="/org.openoffice.Office.Common/Security/Scripting">'
            '<prop oor:name="MacroSecurityLevel" oor:op="fuse"><value>3</value></prop></item>'
            "</oor:items>",
            encoding="utf-8",
        )
        prepared = writer_compatible_docx(source, workspace / source.name)
        result = subprocess.run(
            [
                str(executable),
                "--headless",
                "--nologo",
                "--nodefault",
                "--norestore",
                f"-env:UserInstallation={profile.as_uri()}",
                "--convert-to",
                PDF_FILTER,
                "--outdir",
                str(workspace),
                str(prepared),
            ],
            cwd=executable.parent,
            stdin=subprocess.DEVNULL,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
            check=False,
        )
    pdf = workspace / f"{source.stem}.pdf"
    if result.returncode or not pdf.is_file():
        raise ValueError("LibreOffice 未生成 PDF，请检查 Word 文件能否打开。")
    with pdf.open("rb") as stream:
        if stream.read(5) != b"%PDF-":
            raise ValueError("LibreOffice 未生成有效的 PDF。")
    return pdf
