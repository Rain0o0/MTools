import asyncio
import logging
import threading
import time
from pathlib import Path

from mtools.adapters import desktop
from mtools.adapters.desktop import DesktopIdle, DesktopService, retire_idle_desktop
from mtools.adapters.mcp_server import McpGateway
from mtools.bootstrap.config import Settings
from mtools.bootstrap.on_demand import OnDemandServices
from mtools.bootstrap.tools import assemble_tools
from mtools.contracts.image_cutout import InstallCutout
from mtools.contracts.media import Job
from mtools.platform.execution import ToolRuntime
from mtools.platform.media_workspace import MediaWorkspace


def test_discovery_and_text_do_not_open_media_or_lan(tmp_path: Path) -> None:
    settings = Settings(data_dir=tmp_path)
    logger = logging.getLogger(__name__)
    service = OnDemandServices(settings, logger)

    def unavailable() -> object:
        raise AssertionError("service was constructed at discovery")

    registry = assemble_tools(settings, deferred_media=service.media, deferred_lan=service.lan)
    gateway = McpGateway(ToolRuntime(registry, logger))
    names = {tool.name for tool in gateway.list_tools()}
    assert "mtools_image_editor__cutout_v1" in names
    assert "mtools_lan_transfer__start_v1" in names
    result = asyncio.run(gateway.call("mtools_json_formatter__format_v1", {"text": "{}"}))
    assert not result.isError
    assert not (tmp_path / "media").exists()
    environment = asyncio.run(gateway.call("mtools_image_editor__cutout_environment_v1", {}))
    assert not environment.isError
    assert (tmp_path / "media" / "workspace.sqlite3").is_file()
    assert service.media().thread is None
    assert service._lan is None
    service.close()


def test_desktop_service_drains_accepted_job_after_close(tmp_path: Path, monkeypatch) -> None:
    started = threading.Event()
    finish = threading.Event()
    completed = threading.Event()

    def work(self: MediaWorkspace, row, job: Job) -> None:
        started.set()
        assert finish.wait(10)
        job.status = "succeeded"
        with self.transaction() as conn:
            conn.execute("UPDATE jobs SET data=? WHERE id=?", (job.model_dump_json(), job.job_id))
        completed.set()

    monkeypatch.setattr(MediaWorkspace, "perform", work)
    service = DesktopService(Settings(data_dir=tmp_path))
    service.start()
    close_started = threading.Event()

    def close() -> None:
        close_started.set()
        service.close(drain=True)

    try:
        media = service.app.state.media
        media.submit("image-editor", InstallCutout(allow_network=True))
        assert started.wait(5)
        closer = threading.Thread(target=close)
        closer.start()
        assert close_started.wait(2)
        time.sleep(0.4)
        assert closer.is_alive() and not completed.is_set()
        finish.set()
        closer.join(12)
        assert not closer.is_alive() and completed.is_set()
    finally:
        finish.set()
        if service.thread.is_alive():
            service.close()


def test_desktop_idle_demotes_only_without_edits_or_active_work(monkeypatch) -> None:
    now = [100.0]
    monkeypatch.setattr(desktop.time, "monotonic", lambda: now[0])
    started: list[str] = []
    monkeypatch.setattr(desktop, "start_lightweight_tray", lambda: started.append("tray") or True)
    closed: list[bool] = []

    class Service:
        busy = False

        def has_active_work(self):
            return self.busy

    service = Service()
    idle = DesktopIdle()
    assert not retire_idle_desktop(idle, service, lambda: closed.append(True), 3600)
    idle.record(False)
    now[0] += 3599
    assert not retire_idle_desktop(idle, service, lambda: closed.append(True), 3600)
    now[0] += 1
    service.busy = True
    assert not retire_idle_desktop(idle, service, lambda: closed.append(True), 3600)
    service.busy = False
    idle.record(True)
    now[0] += 3700
    assert not retire_idle_desktop(idle, service, lambda: closed.append(True), 3600)
    idle.record(False)
    now[0] += 3600
    assert retire_idle_desktop(idle, service, lambda: closed.append(True), 3600)
    assert started == ["tray"] and closed == [True]
