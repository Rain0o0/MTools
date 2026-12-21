import math
import threading
from pathlib import Path
from tempfile import TemporaryFile

from mtools.adapters.media_process import MediaProcess
from mtools.contracts.media import VideoSceneDetect, VideoSceneResult
from mtools.contracts.models import AppError

MAX_SCENE_CUTS = 500


def detect_scenes(
    process: MediaProcess,
    parameters: VideoSceneDetect,
    source: Path,
    duration: float,
    cancel: threading.Event,
) -> VideoSceneResult:
    """Scan original video with FFmpeg without rendering or overwriting media."""
    if not process.ffmpeg:
        raise AppError(503, "MEDIA_UNAVAILABLE", "请安装 FFmpeg 后重新检测")
    command = [
        str(process.ffmpeg),
        "-nostdin",
        "-hide_banner",
        "-loglevel",
        "error",
        "-protocol_whitelist",
        "file",
        "-format_whitelist",
        "mov,mp4,m4a,3gp,3g2,mj2,matroska,webm",
        "-i",
        str(source),
        "-map",
        "0:V:0",
        "-an",
        "-sn",
        "-dn",
        "-vf",
        f"setpts=PTS-STARTPTS,scdet=t={parameters.threshold:g},"
        "metadata=mode=print:key=lavfi.scd.time:file=-",
        "-f",
        "null",
        "-",
    ]
    cuts: list[float] = []
    truncated = False
    with TemporaryFile(mode="w+b") as metadata:
        process.run(command, cancel, stdout=metadata.fileno())
        metadata.seek(0)
        for line in metadata:
            if not line.startswith(b"lavfi.scd.time="):
                continue
            try:
                timestamp = round(float(line.partition(b"=")[2]), 3)
            except ValueError:
                continue
            if not math.isfinite(timestamp) or not 0 < timestamp < duration:
                continue
            if cuts and timestamp <= cuts[-1]:
                continue
            if len(cuts) == MAX_SCENE_CUTS:
                truncated = True
                break
            cuts.append(timestamp)
    return VideoSceneResult(
        artifact_id=parameters.artifact_id, duration=duration, cuts=cuts, truncated=truncated
    )
