import base64
import struct
import threading
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from mtools.adapters.media_process import MAX_UPLOAD_BYTES, MediaProcess
from mtools.contracts.media import AudioEdit, MediaInfo, ReadArtifact, VideoEdit
from mtools.platform.media_workspace import MediaWorkspace
from mtools.shared.subtitles import subtitle_duration
from PIL import Image


def test_large_local_media_is_referenced_and_can_be_read_past_upload_limit(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    media = MediaWorkspace(tmp_path / "workspace")
    source = tmp_path / "original.wav"
    with source.open("wb") as stream:
        stream.seek(MAX_UPLOAD_BYTES + 16)
        stream.write(b"valid marker")
    monkeypatch.setattr(
        media.process, "inspect", lambda p: MediaInfo(kind="audio", duration=7200, has_audio=True)
    )
    item = media.register_local_source(str(source), "ui:test")
    assert item.source_type == "local" and item.size > MAX_UPLOAD_BYTES
    assert list(media.files.iterdir()) == []
    params = ReadArtifact(artifact_id=item.artifact_id, offset=MAX_UPLOAD_BYTES + 16)
    chunk = media.read(params.artifact_id, params.offset)
    assert base64.b64decode(chunk.content_base64) == b"valid marker"
    assert chunk.next_offset is None


def test_generated_artifact_is_not_subject_to_upload_limit(tmp_path: Path) -> None:
    media = MediaWorkspace(tmp_path)
    output = media.file_path("a" * 32, "wav")
    with output.open("wb") as stream:
        stream.truncate(MAX_UPLOAD_BYTES + 1)
    item = media.register_file(
        output,
        "render.wav",
        MediaInfo(kind="audio", duration=3601),
        "ui:test",
    )
    assert item.size == MAX_UPLOAD_BYTES + 1


def test_open_wide_local_image_and_trim_after_one_hour(tmp_path: Path) -> None:
    source = tmp_path / "wide.png"
    Image.new("RGB", (5000, 24), "red").save(source)
    inspect = MediaProcess.inspect_local_image(source, "PNG")
    assert (inspect.width, inspect.height) == (5000, 24)

    processor = MediaProcess()
    if not processor.available:
        pytest.skip("需要 FFmpeg 与 FFprobe")
    assert processor.inspect(source).width == 5000
    wav = tmp_path / "long.wav"
    samples = 8000 * 3602
    with wav.open("wb") as stream:
        stream.write(
            struct.pack(
                "<4sI4s4sIHHIIHH4sI",
                b"RIFF",
                36 + 2 * samples,
                b"WAVE",
                b"fmt ",
                16,
                1,
                1,
                8000,
                16000,
                2,
                16,
                b"data",
                2 * samples,
            )
        )
        stream.truncate(44 + samples * 2)
    info = processor.inspect(wav)
    assert info.duration == pytest.approx(3602)
    cut = tmp_path / "trimmed.wav"
    parameters = AudioEdit(
        artifact_id="a" * 32,
        start_seconds=3601,
        end_seconds=3601.25,
        output_format="wav",
    )
    command = processor.command(parameters, wav, info, None, None, cut)
    assert "-fs" not in command and command[command.index("-rf64") + 1] == "auto"
    processor.run(command, threading.Event())
    assert processor.inspect(cut).duration == pytest.approx(0.25, abs=0.01)


def test_oversized_upload_copy_remains_bounded(authenticated: TestClient) -> None:
    response = authenticated.post(
        "/api/v1/artifacts/upload?name=big.wav",
        headers={"content-length": str(MAX_UPLOAD_BYTES + 1)},
        content=b"test",
    )
    assert response.status_code == 413
    assert response.json()["error"]["code"] == "REQUEST_TOO_LARGE"


def test_video_schema_accepts_real_dimensions_and_long_timeline() -> None:
    options = VideoEdit.model_validate(
        {
            "artifact_id": "a" * 32,
            "crop": {"x": 4100, "y": 0, "width": 5000, "height": 100},
            "segments": [{"start_seconds": 3700, "end_seconds": 9600}],
            "resize_width": 7680,
        }
    )
    assert options.crop and options.crop.x == 4100
    assert options.segments[0].end_seconds == 9600


def test_subtitle_metadata_streams_large_local_file(tmp_path: Path) -> None:
    source = tmp_path / "long.srt"
    with source.open("w", encoding="utf-8") as stream:
        for index in range(1000):
            stream.write(f"{index + 1}\n02:00:00,000 --> 02:00:01,000\n" + "字" * 110 + "\n\n")
    assert source.stat().st_size > 300_000
    assert subtitle_duration(source) == 7201
