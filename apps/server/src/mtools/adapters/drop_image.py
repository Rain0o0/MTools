import ctypes
import os
import shutil
from pathlib import Path
from tempfile import TemporaryDirectory
from typing import BinaryIO, Literal, cast

from PIL import Image, ImageOps

ImageFormat = Literal["webp", "png", "jpg"]
INPUT_FORMATS = {".webp": "WEBP", ".png": "PNG", ".jpg": "JPEG", ".jpeg": "JPEG", ".avif": "AVIF"}
OUTPUT_FORMATS = {"webp": "WEBP", "png": "PNG", "jpg": "JPEG"}


class DiskCheckedOutput:
    """Check free disk space on each encoded write without exposing a raw file descriptor."""

    def __init__(self, stream: BinaryIO, target: Path) -> None:
        self.stream = stream
        self.target = target

    def write(self, data: bytes) -> int:
        if shutil.disk_usage(self.target).free < len(data) + 64 * 1024**2:
            raise OSError("目标磁盘空间不足")
        return self.stream.write(data)

    def flush(self) -> None:
        self.stream.flush()

    def tell(self) -> int:
        return self.stream.tell()

    def seek(self, offset: int, whence: int = 0) -> int:
        return self.stream.seek(offset, whence)


def local_path(path: Path) -> Path:
    """Resolve an explicit local path without accepting device or network paths."""
    if not path.is_absolute() or path.drive.startswith("\\\\"):
        raise ValueError("仅支持本机文件和文件夹")
    resolved = path.resolve(strict=True)
    if resolved.drive.startswith("\\\\"):
        raise ValueError("仅支持本机文件和文件夹")
    return resolved


def convert_image(source: Path, target: Path, output_format: ImageFormat) -> Path | None:
    """Decode one local still image and publish a new file without overwriting anything."""
    source = local_path(source)
    supported = INPUT_FORMATS.get(source.suffix.lower())
    if not source.is_file() or supported is None:
        raise ValueError("仅支持 PNG、JPEG、WebP 或 AVIF 文件")
    encoder = OUTPUT_FORMATS[output_format]
    with Image.open(source, formats=[supported]) as original:
        if original.format == encoder:
            return None
        if getattr(original, "n_frames", 1) != 1:
            raise ValueError("暂不支持在右拖菜单转换动图")
        image = ImageOps.exif_transpose(original)
    if encoder == "JPEG":
        if image.mode in {"RGBA", "LA"} or "transparency" in image.info:
            rgba = image.convert("RGBA")
            image = Image.new("RGB", rgba.size, "white")
            image.paste(rgba, mask=rgba.getchannel("A"))
        else:
            image = image.convert("RGB")
    elif image.mode not in {"RGB", "RGBA", "L", "LA"}:
        image = image.convert("RGBA" if "transparency" in image.info else "RGB")
    with TemporaryDirectory(prefix=".mtools-drop-", dir=target) as folder:
        temporary = Path(folder) / f"converted.{output_format}"
        with temporary.open("wb") as stream:
            image.save(cast(BinaryIO, DiskCheckedOutput(stream, target)), format=encoder)
        index = 0
        while True:
            stem = source.stem if index == 0 else f"{source.stem} ({index})"
            output = target / f"{stem}.{output_format}"
            try:
                os.rename(temporary, output)
                return output
            except FileExistsError:
                index += 1


def main(format_name: str, target: Path, sources: list[Path]) -> None:
    """Dispatch a user-selected Explorer operation without loading the desktop UI."""
    errors: list[str] = []
    try:
        if os.name != "nt" or format_name not in OUTPUT_FORMATS:
            raise ValueError("不支持此操作")
        target = local_path(target)
        if not target.is_dir():
            raise ValueError("请选择本机目标文件夹")
        for source in sources:
            try:
                convert_image(source, target, cast(ImageFormat, format_name))
            except (OSError, ValueError, SyntaxError, Image.DecompressionBombError) as exc:
                if len(errors) < 8:
                    errors.append(f"{source.name}: {exc}")
    except (OSError, ValueError) as exc:
        errors.append(str(exc))
    if errors:
        ctypes.windll.user32.MessageBoxW(None, "\n".join(errors), "MTools 转换失败", 0x10)
        raise SystemExit(1)
