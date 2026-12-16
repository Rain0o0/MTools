"""离线解码位图及受限 SVG 二维码，不加载外部资源。"""

import io
from pathlib import Path
from types import SimpleNamespace
from xml.etree import ElementTree

import resvg_py
import zxingcpp
from PIL import Image


def open_image(source: str | Path | bytes) -> Image.Image:
    if isinstance(source, (str, Path)) and Path(source).stat().st_size > 524288:
        raise ValueError("二维码图片不能超过 512 KiB")
    data = Path(source).read_bytes() if isinstance(source, (str, Path)) else source
    if len(data) > 524288:
        raise ValueError("二维码图片不能超过 512 KiB")
    if data.lstrip().startswith((b"<", b"\xef\xbb\xbf")):
        text = data.decode("utf-8-sig")
        if any(x in text.lower() for x in ("<!doctype", "<!entity", "url(", "@import")):
            raise ValueError("SVG 不允许 DTD、实体或外部资源")
        try:
            root = ElementTree.fromstring(text)
        except ElementTree.ParseError as exc:
            raise ValueError("SVG XML 格式无效") from exc
        if root.tag.split("}")[-1] != "svg":
            raise ValueError("不是 SVG 图片")
        for element in root.iter():
            if element.tag.split("}")[-1] in {"image", "script", "foreignObject", "style"}:
                raise ValueError("SVG 含不支持的活动或嵌入内容")
            for key, value in element.attrib.items():
                if any(x in value.lower() for x in ("url(", "@import")):
                    raise ValueError("SVG 不允许外部资源或样式资源引用")
                if key.split("}")[-1] == "href" and not value.startswith("#"):
                    raise ValueError("SVG 不允许外部资源")
        data = resvg_py.svg_to_bytes(
            svg_string=text,
            width=1600,
            height=1600,
            background="white",
            skip_system_fonts=True,
            dpi=96,
        )
    image = Image.open(io.BytesIO(data))
    if image.width * image.height > 16000000:
        raise ValueError("图片不能超过 1600 万像素")
    return image.convert("RGB")


def decode(image: Image.Image) -> list[SimpleNamespace]:
    return [
        SimpleNamespace(type="QRCODE", data=result.text.encode("utf-8"))
        for result in zxingcpp.read_barcodes(
            image, formats=zxingcpp.BarcodeFormats(zxingcpp.BarcodeFormat.QRCode)
        )
        if result.valid
    ]
