import os
from pathlib import Path

import pytest
from mtools.adapters.drop_image import convert_image
from PIL import Image


@pytest.mark.skipif(os.name != "nt", reason="Explorer uses Windows no-replace rename semantics")
def test_drop_converts_without_ffmpeg_and_skips_same_format(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("PATH", "")
    source = tmp_path / "source.jpeg"
    Image.new("RGB", (37, 59), "red").save(source, format="JPEG")
    original = source.read_bytes()
    target = tmp_path / "target"
    target.mkdir()

    assert convert_image(source, target, "jpg") is None
    first = convert_image(source, target, "webp")
    second = convert_image(source, target, "webp")
    assert first == target / "source.webp"
    assert second == target / "source (1).webp"
    assert source.read_bytes() == original
    with Image.open(first) as result:
        assert result.format == "WEBP" and result.size == (37, 59)


@pytest.mark.skipif(os.name != "nt", reason="Windows path validation")
def test_drop_reads_still_avif_and_retains_transparency(tmp_path: Path) -> None:
    source = tmp_path / "transparent.avif"
    Image.new("RGBA", (32, 40), (123, 23, 255, 0)).save(source, format="AVIF")
    result = convert_image(source, tmp_path, "png")
    assert result is not None
    with Image.open(result) as image:
        assert image.format == "PNG" and image.mode == "RGBA"
        assert image.getpixel((0, 0))[-1] == 0
