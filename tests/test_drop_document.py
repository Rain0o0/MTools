import os
from pathlib import Path
from subprocess import CompletedProcess
from typing import Any

import pytest
from mtools.adapters import drop_document


@pytest.mark.skipif(os.name != "nt", reason="Explorer uses Windows no-replace rename semantics")
def test_filee_uses_original_pipeline_and_preserves_sources(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    source = tmp_path / "多 页.pdf"
    source.write_bytes(b"source")
    target = tmp_path / "输出"
    target.mkdir()
    collision = target / "多 页-01.png"
    collision.write_bytes(b"old")
    cli = tmp_path / "filee-cli.exe"

    def run(args: list[str], **kwargs: Any) -> CompletedProcess[str]:
        assert args[:-1] == [str(cli), "convert", str(source), "--to", "png", "-o"]
        assert "shell" not in kwargs
        work = Path(args[-1])
        assert work.parent == target
        (work / "多 页-01.png").write_bytes(b"page1")
        (work / "多 页-02.png").write_bytes(b"page2")
        (work / "unrelated.docx").write_bytes(b"unexpected")
        return CompletedProcess(args, 0)

    monkeypatch.setattr(drop_document.subprocess, "run", run)
    outputs = drop_document.convert_local(cli, source, target, "png")
    assert [path.name for path in outputs] == ["多 页-01 (1).png", "多 页-02.png"]
    assert [path.read_bytes() for path in outputs] == [b"page1", b"page2"]
    assert collision.read_bytes() == b"old"
    assert source.read_bytes() == b"source"
    assert set(target.iterdir()) == {*outputs, collision}


def test_failure_does_not_publish_partial_output(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    source = tmp_path / "drawing.dxf"
    source.touch()
    target = tmp_path / "out"
    target.mkdir()

    def run(args: list[str], **kwargs: Any) -> CompletedProcess[str]:
        (Path(args[-1]) / "partial.pdf").touch()
        return CompletedProcess(args, 1)

    monkeypatch.setattr(drop_document.subprocess, "run", run)
    with pytest.raises(ValueError, match="未能完成"):
        drop_document.convert_local(tmp_path / "filee-cli.exe", source, target, "pdf")
    assert not list(target.iterdir())


def test_same_format_is_not_dispatched(tmp_path: Path) -> None:
    source = tmp_path / "doc.pdf"
    source.touch()
    with pytest.raises(ValueError, match="已经是目标格式"):
        drop_document.convert_local(tmp_path / "filee-cli.exe", source, tmp_path, "pdf")


def test_component_unpacks_to_versioned_cache(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    from zipfile import ZipFile

    def download(destination: Path) -> None:
        with ZipFile(destination, "w") as archive:
            archive.writestr("upstream/filee-cli.exe", "existing engine")
            archive.writestr("upstream/resources/example.txt", "runtime resource")

    monkeypatch.setattr(drop_document, "download_archive", download)
    component = tmp_path / "cache" / "filee"
    result = drop_document.install_component(component)
    assert result == component / "filee-cli.exe"
    assert result.read_text() == "existing engine"
    assert (component / "resources" / "example.txt").is_file()
    assert list(component.parent.iterdir()) == [component]
