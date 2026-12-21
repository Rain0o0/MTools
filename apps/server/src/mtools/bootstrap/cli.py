import argparse
import asyncio
import io
import sys
from pathlib import Path

from mtools.bootstrap.config import Settings


def main() -> None:
    if len(sys.argv) >= 5 and sys.argv[1] == "_drop-image":
        from mtools.adapters.drop_image import main as drop_image_main

        drop_image_main(sys.argv[2], Path(sys.argv[3]), [Path(p) for p in sys.argv[4:]])
        return
    if len(sys.argv) >= 5 and sys.argv[1] == "_drop-document":
        from mtools.adapters.drop_document import main as drop_document_main

        drop_document_main(sys.argv[2], Path(sys.argv[3]), [Path(p) for p in sys.argv[4:]])
        return
    if len(sys.argv) == 3 and sys.argv[1] == "_speech-worker":
        from mtools.adapters.speech_worker import main as speech_main

        speech_main(Path(sys.argv[2]))
        return
    if len(sys.argv) in (4, 6) and sys.argv[1] == "_cutout-worker":
        from mtools.adapters.cutout_worker import main as cutout_main

        cutout_paths = [Path(value) for value in sys.argv[2:]]
        if len(cutout_paths) == 2:
            cutout_main(cutout_paths[0], cutout_paths[1], None, None)
        else:
            cutout_main(cutout_paths[0], cutout_paths[1], cutout_paths[2], cutout_paths[3])
        return
    for stream in (sys.stdout, sys.stderr):
        if isinstance(stream, io.TextIOWrapper):
            stream.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description="MTools 工具箱")
    parser.add_argument(
        "command", nargs="?", choices=["desktop", "serve", "mcp"], default="desktop"
    )
    parser.add_argument("--host")
    parser.add_argument("--port", type=int)
    args = parser.parse_args()
    overrides = {
        key: value for key, value in vars(args).items() if key != "command" and value is not None
    }
    settings = Settings(**overrides)
    if args.command == "serve":
        import uvicorn

        from mtools.bootstrap.app import create_app

        uvicorn.run(create_app(settings), host=settings.host, port=settings.port, access_log=False)
    elif args.command == "mcp":
        from mtools.adapters.logging import create_logger
        from mtools.adapters.mcp_server import serve_stdio
        from mtools.bootstrap.on_demand import OnDemandServices
        from mtools.bootstrap.tools import assemble_tools
        from mtools.platform.execution import ToolRuntime

        logger = create_logger(
            settings.data_dir / "logs", settings.log_max_bytes, settings.log_backup_count
        )
        services = OnDemandServices(settings, logger)
        try:
            registry = assemble_tools(
                settings, deferred_media=services.media, deferred_lan=services.lan
            )
            asyncio.run(serve_stdio(ToolRuntime(registry, logger)))
        finally:
            services.close()
            for handler in logger.handlers:
                handler.close()
    else:
        from mtools.adapters.desktop import bundled_web_dir, run_desktop, show_startup_error

        if web_dir := bundled_web_dir():
            settings = settings.model_copy(update={"web_dir": web_dir})
        try:
            run_desktop(settings)
        except Exception as exc:
            show_startup_error(str(exc))
            raise SystemExit(1) from exc
