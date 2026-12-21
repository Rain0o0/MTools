import json
import os
from pathlib import Path
from subprocess import CompletedProcess
from typing import Any
from zipfile import ZipFile

import pytest
from mtools.adapters import drop_document, drop_office


def test_only_tiny_auto_spacing_in_textbox_is_normalized(tmp_path: Path) -> None:
    source = tmp_path / "original.docx"
    fixed = tmp_path / "normalized.docx"
    ns = drop_office.WORD_NS
    xml = f"""<w:document xmlns:w="{ns}" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"
 xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml" mc:Ignorable="w14">
 <w:body><w:spacing w:lineRule="auto" w:line="60"/><w:txbxContent>
 <w:spacing w:lineRule="auto" w:line="60"/><w:spacing w:lineRule="exact" w:line="60"/>
 </w:txbxContent></w:body></w:document>"""
    with ZipFile(source, "w") as z:
        z.writestr("word/document.xml", xml)
        z.writestr("word/media/sample.bin", b"preserved")
    original = source.read_bytes()
    assert drop_office.writer_compatible_docx(source, fixed) == fixed
    with ZipFile(fixed) as z:
        result = z.read("word/document.xml")
        assert result.count(b'w:line="240"') == 1
        assert result.count(b'w:line="60"') == 2
        assert b'mc:Ignorable="w14"' in result and b"xmlns:w14=" in result
        assert z.read("word/media/sample.bin") == b"preserved"
    assert source.read_bytes() == original


def test_normal_docx_is_not_rewritten(tmp_path: Path) -> None:
    source = tmp_path / "original.docx"
    fixed = tmp_path / "unused.docx"
    with ZipFile(source, "w") as z:
        z.writestr("word/document.xml", f'<w:document xmlns:w="{drop_office.WORD_NS}"/>')
    assert drop_office.writer_compatible_docx(source, fixed) == source
    assert not fixed.exists()


@pytest.mark.skipif(os.name != "nt", reason="Windows Explorer entry")
def test_docx_uses_one_confirm_and_no_filee(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    source = tmp_path / "in.docx"
    source.touch()
    monkeypatch.setenv("LOCALAPPDATA", str(tmp_path))
    requested = []

    def confirm(_handle: Any, message: str, *_args: Any) -> int:
        requested.append(message)
        return 6

    def install(component: Path) -> Path:
        exe = component / drop_office.PROGRAM
        exe.parent.mkdir(parents=True)
        exe.touch()
        return exe

    def render(app: Path, src: Path, temp: Path) -> Path:
        assert app.is_file() and src == source
        result = temp / "in.pdf"
        result.write_bytes(b"%PDF-test")
        return result

    def unexpected(*args: Any) -> Any:
        pytest.fail("DOCX unexpectedly routed to Filee")

    monkeypatch.setattr(drop_document, "install_office", install)
    monkeypatch.setattr(drop_document, "writer_pdf", render)
    monkeypatch.setattr(drop_document, "install_component", unexpected)
    monkeypatch.setattr(drop_document, "convert_local", unexpected)
    monkeypatch.setattr(drop_document.ctypes.windll.user32, "MessageBoxW", confirm)
    drop_document.main("pdf", tmp_path, [source])
    drop_document.main("pdf", tmp_path, [source])
    assert len(requested) == 1 and "376 MB" in requested[0]
    assert (tmp_path / "in.pdf").is_file() and (tmp_path / "in (1).pdf").is_file()


def test_profile_cleanup_retries_transient_directory_lock(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    profile = tmp_path / "test-private-profile"
    profile.mkdir()
    real_remove = drop_office.shutil.rmtree
    attempts = []

    def flaky_remove(path: Path) -> None:
        attempts.append(path)
        if len(attempts) < 3:
            raise OSError(145, "directory not empty", str(path))
        real_remove(path)

    monkeypatch.setattr(drop_office, "mkdtemp", lambda **kwargs: str(profile))
    monkeypatch.setattr(drop_office.shutil, "rmtree", flaky_remove)
    monkeypatch.setattr(drop_office.time, "sleep", lambda _delay: None)
    with drop_office.writer_profile() as actual:
        assert actual == profile
    assert len(attempts) == 3
    assert not profile.exists()


def test_profile_cleanup_does_not_turn_success_into_failure(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    profile = tmp_path / "profile"
    profile.mkdir()
    monkeypatch.setattr(drop_office, "mkdtemp", lambda **kwargs: str(profile))

    def still_busy(path: Path) -> None:
        raise OSError(145, "directory not empty", str(path))

    with monkeypatch.context() as local:
        local.setattr(drop_office.shutil, "rmtree", still_busy)
        local.setattr(drop_office.time, "sleep", lambda _delay: None)
        with drop_office.writer_profile():
            assert profile.is_dir()
        with pytest.raises(ValueError, match="failed to render"):
            with drop_office.writer_profile():
                raise ValueError("failed to render")


def test_writer_filter_exports_final_content_without_embedded_source(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    source = tmp_path / "original.docx"
    with ZipFile(source, "w") as z:
        z.writestr("word/document.xml", f'<w:document xmlns:w="{drop_office.WORD_NS}"/>')
    workspace = tmp_path / "output"
    workspace.mkdir()
    cli = tmp_path / "soffice.com"

    def run(args: list[str], **kwargs: Any) -> CompletedProcess[str]:
        name, filter_name, options = args[args.index("--convert-to") + 1].split(":", 2)
        assert (name, filter_name) == ("pdf", "writer_pdf_Export")
        assert json.loads(options) == {
            key: {"type": "boolean", "value": "false"}
            for key in ("ExportTrackedChanges", "ExportNotes", "ExportNotesInMargin", "IsAddStream")
        }
        (workspace / "original.pdf").write_bytes(b"%PDF-validated")
        return CompletedProcess(args, 0)

    monkeypatch.setattr(drop_office.subprocess, "run", run)
    assert drop_office.writer_pdf(cli, source, workspace).read_bytes().startswith(b"%PDF-")
