import logging
import threading
from typing import TYPE_CHECKING

from mtools.bootstrap.config import Settings
from mtools.contracts.models import AppError

if TYPE_CHECKING:
    from mtools.platform.media_workspace import MediaWorkspace
    from mtools.tools.tool_lan_transfer.service import LanTransferService


class OnDemandServices:
    """Start the MCP services independently only after a valid tool call."""

    def __init__(self, settings: Settings, logger: logging.Logger) -> None:
        self.settings = settings
        self.logger = logger
        self._lock = threading.RLock()
        self._media: MediaWorkspace | None = None
        self._lan: LanTransferService | None = None
        self._closed = False

    def media(self) -> "MediaWorkspace":
        from mtools.platform.media_workspace import MediaWorkspace

        with self._lock:
            if self._closed:
                raise AppError(503, "SERVICE_CLOSED", "MTools is shutting down")
            if self._media is None:
                config = self.settings
                media = MediaWorkspace(
                    config.data_dir,
                    config.media_retention_hours,
                    self.logger,
                    yovoice_home=config.yovoice_home,
                    idle_worker_seconds=15,
                )
                self._media = media
            return self._media

    def lan(self) -> "LanTransferService":
        from mtools.tools.tool_lan_transfer.service import create_lan_service

        with self._lock:
            if self._lan is None:
                self._lan = create_lan_service(self.media())
            if self._lan is None:
                raise AppError(503, "LAN_UNAVAILABLE", "局域网工具初始化失败")
            return self._lan

    def close(self) -> None:
        with self._lock:
            self._closed = True
            lan, media = self._lan, self._media
        if lan is not None:
            lan.close()
        if media is not None:
            media.drain()
            media.close()
