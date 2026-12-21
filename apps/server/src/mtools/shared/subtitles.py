import html
import re
import threading
from collections.abc import Iterable, Iterator
from dataclasses import dataclass
from pathlib import Path

from mtools.contracts.models import AppError

TIMING = re.compile(
    r"^(\d{1,6}:)?(\d{2}):(\d{2})[,.](\d{3})\s+-->\s+"
    r"(\d{1,6}:)?(\d{2}):(\d{2})[,.](\d{3})(?:\s+.*)?$"
)
MAX_BLOCK_CHARS = 65_536


@dataclass(frozen=True)
class Cue:
    start: float
    end: float
    text: str


def cue_blocks(lines: Iterable[str]) -> Iterator[list[str]]:
    """Buffer at most one subtitle block, independent of the file size."""
    pending: list[str] = []
    size = 0
    for line in lines:
        if "\x00" in line:
            raise AppError(422, "INVALID_SUBTITLE", "字幕须为 UTF-8 文本")
        if not line.strip():
            if pending:
                yield pending
            pending, size = [], 0
            continue
        size += len(line)
        if size > MAX_BLOCK_CHARS:
            raise AppError(422, "INVALID_SUBTITLE", "单条字幕格式异常或过长")
        pending.append(line.rstrip("\r\n"))
    if pending:
        yield pending


def iter_cues(lines: Iterable[str], *, speech: bool = False) -> Iterator[Cue]:
    """Validate timing in a stream; synthesis retains its explicit per-job budget."""
    previous: Cue | None = None
    count = total_chars = 0
    for block in cue_blocks(lines):
        if block[0].startswith(("WEBVTT", "NOTE", "STYLE", "REGION")):
            continue
        index = 0 if "-->" in block[0] else 1
        match = TIMING.fullmatch(block[index]) if len(block) > index else None
        if not match:
            raise AppError(422, "INVALID_SUBTITLE", "字幕格式无效，请提供带时间轴的 SRT 或 WebVTT")
        values = match.groups()
        times = []
        for offset in (0, 4):
            hours = int((values[offset] or "0:")[:-1])
            minutes, seconds, milliseconds = map(int, values[offset + 1 : offset + 4])
            if minutes >= 60 or seconds >= 60:
                raise AppError(422, "INVALID_SUBTITLE", "字幕时间格式无效")
            times.append(hours * 3600 + minutes * 60 + seconds + milliseconds / 1000)
        body = html.unescape(re.sub(r"<[^<>]*>", "", " ".join(block[index + 1 :]))).strip()
        start, end = times
        if not body or not 0 <= start < end:
            raise AppError(422, "INVALID_SUBTITLE", "字幕内容不能为空，结束时间须晚于开始时间")
        if previous and (start < previous.start or (speech and start < previous.end)):
            raise AppError(422, "SUBTITLE_OVERLAP", "字幕须按时间排序；配音字幕的时间段不能重叠")
        previous = Cue(start, end, body)
        count += 1
        total_chars += len(body)
        if speech and (len(body) > 2000 or count > 200 or total_chars > 20000):
            raise AppError(
                422,
                "SUBTITLE_LIMIT",
                "单次配音最多 200 条、20000 字，单条最多 2000 字，请按需分段生成。",
            )
        yield previous
    if not count:
        raise AppError(422, "INVALID_SUBTITLE", "字幕须包含至少一条有效内容")


def parse_subtitles(text: str, *, speech: bool = False) -> list[Cue]:
    return list(iter_cues(text.lstrip("\ufeff").splitlines(), speech=speech))


def iter_subtitle_file(
    path: Path, cancel: threading.Event | None = None, *, speech: bool = False
) -> Iterator[Cue]:
    """Read local subtitles in bounded chunks without a whole-file byte ceiling."""
    try:
        with path.open(encoding="utf-8-sig") as stream:

            def lines() -> Iterator[str]:
                while line := stream.readline(MAX_BLOCK_CHARS + 1):
                    if cancel and cancel.is_set():
                        raise AppError(409, "JOB_CANCELLED", "处理已取消")
                    if len(line) > MAX_BLOCK_CHARS:
                        raise AppError(422, "INVALID_SUBTITLE", "单条字幕格式异常或过长")
                    yield line

            yield from iter_cues(lines(), speech=speech)
    except UnicodeError as exc:
        raise AppError(422, "INVALID_SUBTITLE", "字幕须使用 UTF-8 编码") from exc


def parse_subtitle_file(
    path: Path, *, speech: bool, cancel: threading.Event | None = None
) -> list[Cue]:
    return list(iter_subtitle_file(path, cancel, speech=speech))


def subtitle_duration(path: Path, cancel: threading.Event | None = None) -> float:
    return max(cue.end for cue in iter_subtitle_file(path, cancel))
