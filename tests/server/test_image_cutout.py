import io
import threading
from collections.abc import Callable
from pathlib import Path
from zipfile import ZipFile

import pytest
from fastapi.testclient import TestClient
from mtools.adapters.image_cutout import ImageCutout, unpack_wheel
from mtools.bootstrap.app import create_app
from mtools.bootstrap.config import Settings
from mtools.contracts.image_cutout import CutoutEnvironment
from mtools.contracts.media import Job
from PIL import Image
from test_media import upload, wait_job

BASE = "/api/v1/tools/image-editor/operations"


@pytest.fixture
def blank_media_client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setattr("mtools.adapters.media_process.find_program", lambda name: None)
    client = TestClient(create_app(Settings(data_dir=tmp_path)), base_url="http://127.0.0.1:8000")
    return client


def test_cutout_requests_explicit_install_and_returns_alpha(
    blank_media_client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    ready = False
    installs = 0

    def environment(self: ImageCutout) -> CutoutEnvironment:
        return CutoutEnvironment(
            supported=True,
            installed=ready,
            download_bytes=0 if ready else 32_394_896,
            message="组件测试",
        )

    def install(self: ImageCutout, cancel: threading.Event) -> None:
        nonlocal ready, installs
        assert not cancel.is_set()
        installs += 1
        ready = True

    def predict(self: ImageCutout, source: Path, output: Path, cancel: threading.Event) -> None:
        assert ready and not cancel.is_set()
        with Image.open(source) as opened:
            result = opened.convert("RGBA")
        result.putpixel((0, 0), (0, 0, 0, 0))
        result.save(output)

    monkeypatch.setattr(ImageCutout, "environment", environment)
    monkeypatch.setattr(ImageCutout, "install", install)
    monkeypatch.setattr(ImageCutout, "run", predict)
    with blank_media_client as client:
        response = client.post("/api/v1/session", headers={"Origin": "http://127.0.0.1:8000"})
        assert response.status_code == 200
        client.headers["X-CSRF-Token"] = response.json()["csrf_token"]
        check_cutout(client, lambda: installs)


def check_cutout(client: TestClient, installation_count: Callable[[], int]) -> None:
    response = client.post(f"{BASE}/cutout-environment/execute", json={"parameters": {}})
    assert response.status_code == 200 and not response.json()["installed"]
    buf = io.BytesIO()
    Image.new("RGB", (16, 16), "red").save(buf, format="PNG")
    original = buf.getvalue()
    item = upload(client, "product.png", original)
    request = {"parameters": {"artifact_id": item["artifact_id"]}}
    response = client.post(f"{BASE}/cutout/execute", json=request)
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "CUTOUT_INSTALL_REQUIRED"
    assert installation_count() == 0
    response = client.post(f"{BASE}/install-cutout/execute", json={"parameters": {}})
    assert response.status_code == 422 and installation_count() == 0
    response = client.post(
        f"{BASE}/install-cutout/execute", json={"parameters": {"allow_network": True}}
    )
    assert response.status_code == 202, response.text
    install_job = Job.model_validate(wait_job(client, response.json()["job_id"]))
    assert install_job.status == "succeeded" and install_job.operation_id == "install-cutout"
    response = client.post(f"{BASE}/cutout/execute", json=request)
    assert response.status_code == 202, response.text
    job = Job.model_validate(wait_job(client, response.json()["job_id"]))
    assert job.status == "succeeded" and job.operation_id == "cutout"
    assert job.result and job.result.media_type == "image/png"
    output = client.get(f"/api/v1/artifacts/{job.result.artifact_id}/content")
    with Image.open(io.BytesIO(output.content)) as png:
        assert png.mode == "RGBA" and png.getpixel((0, 0)) == (0, 0, 0, 0)
    assert client.get(f"/api/v1/artifacts/{item['artifact_id']}/content").content == original
    assert installation_count() == 1


def test_optional_wheel_rejects_paths_escaping_staging(tmp_path: Path) -> None:
    wheel = tmp_path / "locked.whl"
    with ZipFile(wheel, "w") as archive:
        archive.writestr("../unexpected.dll", b"bad")
    target = tmp_path / "private"
    target.mkdir()
    with pytest.raises(ValueError, match="unexpected wheel entry"):
        unpack_wheel(wheel, target, threading.Event(), float("inf"))
    assert not (tmp_path / "unexpected.dll").exists()
