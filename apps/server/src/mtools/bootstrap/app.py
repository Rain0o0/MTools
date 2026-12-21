from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Annotated, cast

import anyio
from fastapi import FastAPI, Query, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import FileResponse, JSONResponse
from starlette.exceptions import HTTPException
from starlette.staticfiles import StaticFiles

from mtools import __version__
from mtools.adapters.ai_connection import CodexConnector, connection_for, test_connection
from mtools.adapters.logging import create_logger
from mtools.adapters.preferences import PreferenceStore
from mtools.bootstrap.config import Settings
from mtools.bootstrap.lan_routes import register_lan_routes
from mtools.bootstrap.media_routes import register_media_routes
from mtools.bootstrap.security import SecurityMiddleware, error_response
from mtools.bootstrap.tools import assemble_tools
from mtools.contracts.models import (
    AiConnection,
    AppError,
    Capabilities,
    Catalog,
    CatalogEntry,
    CodexStatus,
    ConnectionTest,
    ErrorInfo,
    ErrorResponse,
    Health,
    Preferences,
    PreferenceUpdate,
    SessionInfo,
)
from mtools.platform.execution import ToolRuntime
from mtools.platform.media_workspace import MediaWorkspace
from mtools.platform.session import SessionStore
from mtools.tools.tool_authenticator.schemas import AuthExecuteRequest, AuthResult
from mtools.tools.tool_credential_vault.schemas import VaultRequest, VaultResult
from mtools.tools.tool_json_formatter.schemas import JsonExecuteRequest, JsonResult
from mtools.tools.tool_json_lines.schemas import JsonLinesExecuteRequest, JsonLinesResult
from mtools.tools.tool_lan_transfer.service import create_lan_service
from mtools.tools.tool_text_codec.schemas import CodecExecuteRequest, CodecResult
from mtools.tools.tool_text_diff.schemas import DiffExecuteRequest, DiffResult


def create_app(settings: Settings | None = None, desktop_token: str | None = None) -> FastAPI:
    """装配平台、受信任工具、错误边界与同源静态站点。"""
    config = settings or Settings()
    if config.mode == "desktop" and desktop_token is None:
        raise ValueError("桌面服务必须由受控窗口启动")
    sessions = SessionStore(config.session_ttl_seconds, config.max_sessions)
    capabilities = Capabilities(
        mode=config.mode,
        artifact_retention_hours=config.media_retention_hours,
        capabilities={
            "filesystem": False,
            "network": False,
            "clipboard": False,
            "lan-transfer": config.mode != "docker-web",
        },
    )

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        logger = await anyio.to_thread.run_sync(
            create_logger, config.data_dir / "logs", config.log_max_bytes, config.log_backup_count
        )
        app.state.logger = logger
        try:
            app.state.preferences = await anyio.to_thread.run_sync(PreferenceStore, config.data_dir)
            app.state.media = await anyio.to_thread.run_sync(
                lambda: MediaWorkspace(
                    config.data_dir,
                    config.media_retention_hours,
                    logger,
                    yovoice_home=config.yovoice_home,
                )
            )
            app.state.media.start()
            app.state.lan = await anyio.to_thread.run_sync(create_lan_service, app.state.media)
            capabilities.capabilities["lan-transfer"] = (
                app.state.lan is not None and config.mode != "docker-web"
            )
            app.state.registry = await anyio.to_thread.run_sync(
                assemble_tools, config, app.state.media, app.state.lan
            )
            app.state.runtime = ToolRuntime(app.state.registry, logger)
            app.state.upload_lock = anyio.Lock()
            app.state.ai_test_lock = anyio.Lock()
            app.state.codex_lock = anyio.Lock()
            app.state.preferences_lock = anyio.Lock()
            app.state.media_check_lock = anyio.Lock()
            app.state.ready = True
            yield
        finally:
            app.state.ready = False
            if getattr(app.state, "lan", None) is not None:
                await anyio.to_thread.run_sync(app.state.lan.close)
            if hasattr(app.state, "media"):
                if getattr(app.state, "drain_media", False):
                    await anyio.to_thread.run_sync(app.state.media.drain)
                await anyio.to_thread.run_sync(app.state.media.close)
            sessions.items.clear()
            for handler in logger.handlers[:]:
                handler.close()
                logger.removeHandler(handler)

    app = FastAPI(
        title="MTools API",
        version=__version__,
        lifespan=lifespan,
        docs_url=None,
        redoc_url=None,
        openapi_url=None,
        responses={
            code: {"model": ErrorResponse}
            for code in (400, 401, 403, 404, 409, 413, 422, 429, 500, 503, 504)
        },
    )
    app.state.ready = False
    app.state.config = config

    class RequestLogger:
        def info(self, message: str, *, extra: dict[str, object]) -> None:
            if hasattr(app.state, "logger"):
                app.state.logger.info(message, extra=extra)

    app.add_middleware(
        SecurityMiddleware,
        settings=config,
        sessions=sessions,
        logger=RequestLogger(),
        desktop_token=desktop_token,
    )

    @app.exception_handler(AppError)
    async def business_error(request: Request, exc: AppError) -> JSONResponse:
        return error_response(exc, request.state.request_id)

    @app.exception_handler(RequestValidationError)
    async def validation_error(request: Request, exc: RequestValidationError) -> JSONResponse:
        details = [
            {"field": ".".join(str(value) for value in item["loc"]), "type": item["type"]}
            for item in exc.errors()
        ]
        return JSONResponse(
            ErrorResponse(
                error=ErrorInfo(
                    code="VALIDATION_ERROR", message="输入参数不符合要求", details=details
                ),
                request_id=request.state.request_id,
            ).model_dump(),
            status_code=422,
        )

    @app.exception_handler(HTTPException)
    async def http_error(request: Request, exc: HTTPException) -> JSONResponse:
        return error_response(
            AppError(exc.status_code, "HTTP_ERROR", "请求地址或方法不可用"),
            request.state.request_id,
        )

    @app.exception_handler(Exception)
    async def unexpected_error(request: Request, exc: Exception) -> JSONResponse:
        app.state.logger.error(
            "unhandled_error", exc_info=exc, extra={"request_id": request.state.request_id}
        )
        response = error_response(
            AppError(500, "INTERNAL_ERROR", "服务暂时异常，请凭诊断编号排查"),
            request.state.request_id,
        )
        response.headers["X-Request-ID"] = request.state.request_id
        return response

    @app.get("/health/live", response_model=Health)
    def live() -> Health:
        return Health(status="ok", version=__version__)

    @app.get("/health/ready", response_model=Health)
    def ready() -> Health:
        if not app.state.ready:
            raise AppError(503, "NOT_READY", "服务初始化尚未完成")
        return Health(status="ready", version=__version__)

    @app.post("/api/v1/session", response_model=SessionInfo)
    async def session(request: Request, response: Response) -> SessionInfo:
        session_id = request.cookies.get("mtools_session")
        value = sessions.get(session_id)
        if value is None:
            session_id, value = sessions.create()
        response.set_cookie(
            "mtools_session",
            session_id or "",
            httponly=True,
            samesite="strict",
            secure=request.url.scheme == "https",
            max_age=config.session_ttl_seconds,
            path="/api/",
        )
        workspace_cookie, _ = app.state.media.identity(request.cookies.get("mtools_workspace"))
        response.set_cookie(
            "mtools_workspace",
            workspace_cookie,
            httponly=True,
            samesite="strict",
            secure=request.url.scheme == "https",
            max_age=2_592_000,
            path="/api/",
        )
        return SessionInfo(csrf_token=value.csrf_token, expires_in=config.session_ttl_seconds)

    @app.get("/api/v1/capabilities", response_model=Capabilities)
    def get_capabilities() -> Capabilities:
        return capabilities

    @app.get("/api/v1/preferences", response_model=Preferences)
    def get_preferences() -> Preferences:
        return cast(Preferences, app.state.preferences.value)

    @app.put("/api/v1/preferences", response_model=Preferences)
    async def save_preferences(body: Preferences) -> Preferences:
        async with app.state.preferences_lock:
            await anyio.to_thread.run_sync(app.state.preferences.save, body)
        return body

    @app.patch("/api/v1/preferences", response_model=Preferences)
    async def patch_preferences(body: PreferenceUpdate) -> Preferences:
        async with app.state.preferences_lock:
            current = cast(Preferences, app.state.preferences.value)
            updated = Preferences.model_validate(
                {**current.model_dump(), **body.model_dump(exclude_none=True)}
            )
            await anyio.to_thread.run_sync(app.state.preferences.save, updated)
        return updated

    @app.get("/api/v1/ai/connection", response_model=AiConnection)
    def ai_connection() -> AiConnection:
        return connection_for(config)

    @app.get("/api/v1/ai/codex", response_model=CodexStatus)
    def codex_status() -> CodexStatus:
        return CodexConnector(config).status()

    @app.post("/api/v1/ai/codex/connect", response_model=CodexStatus)
    async def codex_connect() -> CodexStatus:
        async with app.state.codex_lock:
            return await anyio.to_thread.run_sync(CodexConnector(config).connect)

    @app.post("/api/v1/ai/test", response_model=ConnectionTest)
    async def ai_test() -> ConnectionTest:
        if app.state.ai_test_lock.locked():
            raise AppError(429, "TEST_IN_PROGRESS", "已有连接测试正在进行，请稍候")
        async with app.state.ai_test_lock:
            return await test_connection(config, app.state.registry)

    @app.get("/api/v1/tools", response_model=Catalog)
    def catalog(
        cursor: Annotated[int, Query(ge=0)] = 0,
        limit: Annotated[int, Query(ge=1, le=100)] = 50,
    ) -> Catalog:
        entries = sorted(
            app.state.registry.entries.values(),
            key=lambda item: (item.manifest.category == "媒体工具", item.manifest.tool_id),
        )
        end = cursor + limit
        return Catalog(
            items=entries[cursor:end],
            total=len(entries),
            next_cursor=end if end < len(entries) else None,
        )

    @app.get("/api/v1/tools/{tool_id}", response_model=CatalogEntry)
    def tool_detail(tool_id: str) -> CatalogEntry:
        entry = cast(CatalogEntry | None, app.state.registry.entries.get(tool_id))
        if entry is None:
            raise AppError(404, "TOOL_NOT_FOUND", "找不到此工具")
        return entry

    @app.post("/api/v1/tools/json-formatter/operations/format/execute", response_model=JsonResult)
    async def execute_json(body: JsonExecuteRequest, request: Request) -> JsonResult:
        result = await app.state.runtime.execute(
            "json-formatter", "format", body.parameters.model_dump(), "ui", request.state.request_id
        )
        return cast(JsonResult, result)

    @app.post("/api/v1/tools/text-diff/operations/compare/execute", response_model=DiffResult)
    async def execute_diff(body: DiffExecuteRequest, request: Request) -> DiffResult:
        return cast(
            DiffResult,
            await app.state.runtime.execute(
                "text-diff", "compare", body.parameters.model_dump(), "ui", request.state.request_id
            ),
        )

    @app.post("/api/v1/tools/json-lines/operations/convert/execute", response_model=JsonLinesResult)
    async def execute_lines(body: JsonLinesExecuteRequest, request: Request) -> JsonLinesResult:
        return cast(
            JsonLinesResult,
            await app.state.runtime.execute(
                "json-lines",
                "convert",
                body.parameters.model_dump(),
                "ui",
                request.state.request_id,
            ),
        )

    @app.post("/api/v1/tools/text-codec/operations/transform/execute", response_model=CodecResult)
    async def execute_codec(body: CodecExecuteRequest, request: Request) -> CodecResult:
        return cast(
            CodecResult,
            await app.state.runtime.execute(
                "text-codec",
                "transform",
                body.parameters.model_dump(),
                "ui",
                request.state.request_id,
            ),
        )

    @app.post("/api/v1/tools/authenticator/operations/manage/execute", response_model=AuthResult)
    async def execute_authenticator(body: AuthExecuteRequest, request: Request) -> AuthResult:
        return cast(
            AuthResult,
            await app.state.runtime.execute(
                "authenticator",
                "manage",
                body.parameters.model_dump(),
                "ui",
                request.state.request_id,
            ),
        )

    @app.post(
        "/api/v1/tools/credential-vault/operations/manage/execute", response_model=VaultResult
    )
    async def execute_vault(body: VaultRequest, request: Request) -> VaultResult:
        return cast(
            VaultResult,
            await app.state.runtime.execute(
                "credential-vault",
                "manage",
                body.parameters.model_dump(mode="json")
                | {"password": body.parameters.password.get_secret_value()},
                "ui",
                request.state.request_id,
                owner="ui:" + request.cookies.get("mtools_session", ""),
            ),
        )

    register_media_routes(app)
    register_lan_routes(app)

    @app.api_route(
        "/api/{path:path}",
        methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
        include_in_schema=False,
    )
    def unknown_api(path: str) -> None:
        raise AppError(404, "NOT_FOUND", "找不到此接口")

    if config.web_dir.is_dir() and (config.web_dir / "assets").is_dir():
        app.mount("/assets", StaticFiles(directory=config.web_dir / "assets"), name="assets")

    @app.get("/{path:path}", include_in_schema=False)
    def frontend(path: str) -> FileResponse:
        if path.startswith(("api/", "health/", "assets/")) or "." in path:
            raise AppError(404, "NOT_FOUND", "找不到此资源")
        index = config.web_dir / "index.html"
        if not index.is_file():
            raise AppError(503, "FRONTEND_NOT_BUILT", "前端尚未构建，请参阅源码运行指南")
        return FileResponse(index, headers={"Cache-Control": "no-cache"})

    return app
