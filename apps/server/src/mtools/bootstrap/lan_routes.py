from typing import cast

import anyio
from fastapi import FastAPI, Request

from mtools.bootstrap.media_routes import owner
from mtools.contracts.models import AppError
from mtools.tools.tool_lan_transfer.schemas import (
    LanFile,
    LanFileRegistration,
    LanRefExecute,
    LanStartExecute,
    LanTransfer,
)
from mtools.tools.tool_lan_transfer.service import LanTransferService


def register_lan_routes(app: FastAPI) -> None:
    """在本机会话内注册文件，业务操作统一经 ToolRuntime 执行。"""

    @app.post("/api/v1/tools/lan-transfer/files", response_model=LanFile, status_code=201)
    async def register(body: LanFileRegistration, request: Request) -> LanFile:
        app.state.registry.require("lan-transfer", "start")
        if app.state.config.mode == "docker-web":
            raise AppError(403, "LOCAL_FILES_UNAVAILABLE", "容器模式不支持宿主局域网传输")
        service = cast(LanTransferService, app.state.lan)
        return await anyio.to_thread.run_sync(service.register, body, owner(request))

    @app.post("/api/v1/tools/lan-transfer/operations/start/execute", response_model=LanTransfer)
    async def start(body: LanStartExecute, request: Request) -> LanTransfer:
        return cast(
            LanTransfer,
            await app.state.runtime.execute(
                "lan-transfer",
                "start",
                body.parameters.model_dump(mode="json"),
                "ui",
                request.state.request_id,
                owner(request),
            ),
        )

    @app.post("/api/v1/tools/lan-transfer/operations/status/execute", response_model=LanTransfer)
    async def status(body: LanRefExecute, request: Request) -> LanTransfer:
        return cast(
            LanTransfer,
            await app.state.runtime.execute(
                "lan-transfer",
                "status",
                body.parameters.model_dump(),
                "ui",
                request.state.request_id,
                owner(request),
            ),
        )

    @app.post("/api/v1/tools/lan-transfer/operations/stop/execute", response_model=LanTransfer)
    async def stop(body: LanRefExecute, request: Request) -> LanTransfer:
        return cast(
            LanTransfer,
            await app.state.runtime.execute(
                "lan-transfer",
                "stop",
                body.parameters.model_dump(),
                "ui",
                request.state.request_id,
                owner(request),
            ),
        )
