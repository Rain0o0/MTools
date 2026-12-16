import threading
import time
import wave
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from mtools.adapters.audio_studio import AudioStudio, generation_args
from mtools.contracts.audio_studio import StudioTask
from pydantic import ValidationError

BASE = "/api/v1/tools/audio-studio/operations/"
SFX = "stable-audio-3-small-sfx-q8"


@pytest.mark.parametrize(
    "data",
    [
        {"action": "download", "model": SFX},
        {"action": "setup", "backend": "../cpu", "allow_network": True},
        {"action": "download", "model": "other", "allow_network": True},
        {"action": "generate", "model": SFX, "text": "x", "allow_network": True},
        {"action": "generate", "model": "index-2.5-q8", "text": "x"},
        {"action": "generate", "model": "voxcpm2-q8", "artifact_id": "0" * 32, "text": "x"},
        {"action": "generate", "model": SFX, "text": "x", "seconds": 121},
        {"action": "generate", "model": "voxcpm2-q8", "text": "x", "source_path": "sample.wav"},
    ],
)
def test_reject_out_of_scope(data: dict[str, object]) -> None:
    with pytest.raises(ValidationError):
        StudioTask.model_validate(data)


@pytest.mark.parametrize(
    ("model", "flag"),
    [
        ("voxcpm2-q8", "--vox-mode"),
        ("cosyvoice3-0.5b-q8", "--voice-description"),
        ("index-2.5-q8", "--emotion-text"),
        ("ace-step-1.5-turbo-q8", "--lyrics-file"),
        ("stable-audio-3-medium-q8", "duration_seconds=10"),
        (SFX, "duration_seconds=10"),
        ("kokoro-82m-q8", "zf_xiaobei"),
    ],
)
def test_cli_mapping(tmp_path: Path, model: str, flag: str) -> None:
    sample = model.startswith(("index", "cosy"))
    task = StudioTask.model_validate(
        dict(
            action="generate",
            model=model,
            text="一句台词",
            style="开心" if sample else "",
            artifact_id="0" * 32 if sample else None,
            voice_consent=sample,
            lyrics="歌声" if model.startswith("ace") else "",
        )
    )
    args = generation_args(
        task, tmp_path, tmp_path / "out.wav", tmp_path / "sample.wav" if sample else None
    )
    assert flag in args and "一句台词" not in args
    assert (tmp_path / "prompt.txt").read_text("utf8") == "一句台词"


def test_environment_without_cli(tmp_path: Path) -> None:
    env = AudioStudio(tmp_path).environment()
    assert not env.available and len(env.models) == 7


def test_http_generation(authenticated: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    def render(
        self: AudioStudio,
        task: StudioTask,
        output: Path,
        reference: Path | None,
        cancel: threading.Event,
    ) -> None:
        with wave.open(str(output), "wb") as stream:
            stream.setparams((1, 2, 16000, 0, "NONE", ""))
            stream.writeframes(bytes(32000))

    monkeypatch.setattr(AudioStudio, "run", render)
    resp = authenticated.post(
        BASE + "run/execute",
        json={"parameters": {"action": "generate", "model": SFX, "text": "water"}},
    )
    assert resp.status_code == 202, resp.text
    for _ in range(150):
        job = authenticated.get("/api/v1/jobs/" + resp.json()["job_id"]).json()
        if job["status"] not in ("queued", "running"):
            break
        time.sleep(0.05)
    assert job["status"] == "succeeded", job
    assert job["result"]["info"]["kind"] == "audio"
    assert job["result"]["name"].endswith(".wav")
