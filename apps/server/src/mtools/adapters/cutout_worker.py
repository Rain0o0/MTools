"""Run the cutout model in a disposable CPU process."""

import importlib
import sys
from pathlib import Path
from typing import Any

from PIL import Image, ImageChops, ImageOps


def main(runtime: Path, model: Path, source: Path | None, output: Path | None) -> None:
    """Load the pinned runtime outside the app process and produce a transparent PNG."""
    sys.path.insert(0, str(runtime.resolve()))
    np: Any = importlib.import_module("numpy")
    ort: Any = importlib.import_module("onnxruntime")
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 4
    opts.inter_op_num_threads = 1
    session = ort.InferenceSession(
        str(model), sess_options=opts, providers=["CPUExecutionProvider"]
    )
    if source is None or output is None:
        return
    with Image.open(source) as original:
        original.seek(0)
        img = ImageOps.exif_transpose(original).convert("RGBA")
    pixels = np.asarray(img.convert("RGB").resize((320, 320), Image.Resampling.LANCZOS))
    values = pixels.astype(np.float64) / max(pixels.max(), 1e-6)
    values = (values - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    tensor = np.ascontiguousarray(values.transpose(2, 0, 1)[None], dtype=np.float32)
    pred = session.run(None, {session.get_inputs()[0].name: tensor})[0][0, 0]
    minimum, maximum = float(pred.min()), float(pred.max())
    if not np.isfinite(pred).all() or maximum - minimum < 1e-8:
        raise ValueError("invalid cutout prediction")
    alpha = Image.fromarray(((pred - minimum) / (maximum - minimum) * 255).astype("uint8"))
    alpha = alpha.resize(img.size, Image.Resampling.LANCZOS)
    img.putalpha(ImageChops.multiply(img.getchannel("A"), alpha))
    img.save(output, format="PNG")


if __name__ == "__main__":
    paths = [Path(value) for value in sys.argv[1:]]
    if len(paths) not in (2, 4):
        raise SystemExit(2)
    main(
        paths[0],
        paths[1],
        paths[2] if len(paths) == 4 else None,
        paths[3] if len(paths) == 4 else None,
    )
