import ctypes
import secrets
import socket
import subprocess
import sys
import threading
import time
from collections.abc import Callable
from importlib import import_module
from pathlib import Path
from typing import Any
from urllib.parse import urlsplit

import uvicorn

from mtools.bootstrap.app import create_app
from mtools.bootstrap.config import Settings

DESKTOP_IDLE_SECONDS = 3600

IDLE_EVENT_SCRIPT = """
(() => {
    if (window.__mtoolsIdleTracking) return;
    window.__mtoolsIdleTracking = true;
    let route = location.pathname;
    let editing = false;
    let previous = 0;
    const report = (force = false) => {
        const now = performance.now();
        if (!force && now - previous < 5000) return;
        previous = now;
        window.pywebview?.api?.record_desktop_activity(editing);
    };
    const syncRoute = () => {
        if (route === location.pathname) return;
        route = location.pathname;
        editing = false;
        report(true);
    };
    for (const type of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'input',
                        'change', 'drop', 'paste']) {
        addEventListener(type, event => {
            if (!event.isTrusted) return;
            syncRoute();
            if (route.startsWith('/tools/') && (
                ['input', 'change', 'drop', 'paste'].includes(type) ||
                (type === 'pointerdown' && event.target instanceof Element &&
                    event.target.closest('button, canvas, [role="slider"]'))
            )) {
                if (!editing) {
                    editing = true;
                    report(true);
                }
            }
            report();
        }, {passive: true, capture: true});
    }
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) report(true);
    });
    window.addEventListener('focus', () => report(true));
    window.addEventListener('pywebviewready', () => report(true), {once: true});
    setInterval(syncRoute, 1000);
    report(true);
})();
"""


class DesktopIdle:
    """Track activity from the trusted desktop page, without a system-wide hook."""

    def __init__(self) -> None:
        self.lock = threading.Lock()
        self.last_activity: float | None = None
        self.editing = False

    def record(self, editing: bool) -> None:
        with self.lock:
            self.last_activity = time.monotonic()
            self.editing = editing

    def eligible(self, idle_seconds: float = DESKTOP_IDLE_SECONDS) -> bool:
        with self.lock:
            return (
                self.last_activity is not None
                and not self.editing
                and time.monotonic() - self.last_activity >= idle_seconds
            )


def start_lightweight_tray() -> bool:
    """Ensure the packaged lightweight tray exists before retiring the full desktop."""
    if not getattr(sys, "frozen", False):
        return False
    executable = Path(sys.executable).with_name("MTools-Lightweight.exe")
    try:
        subprocess.Popen(
            [str(executable)],
            cwd=executable.parent,
            stdin=subprocess.DEVNULL,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            creationflags=subprocess.CREATE_NO_WINDOW,
        )
    except OSError:
        return False
    return True


def retire_idle_desktop(
    idle: DesktopIdle,
    service: "DesktopService",
    close_window: Callable[[], object],
    interval: float,
) -> bool:
    """Retire only a ready, quiet window that can return to the packaged tray."""
    if not idle.eligible(interval) or service.has_active_work() or not idle.eligible(interval):
        return False
    if not start_lightweight_tray():
        return False
    close_window()
    return True


class DesktopService:
    """持有随机端口和本实例服务线程，关闭时仅回收自身资源。"""

    def __init__(self, settings: Settings) -> None:
        self.socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        for _ in range(64):
            try:
                self.socket.bind(("127.0.0.1", 49152 + secrets.randbelow(16384)))
                break
            except OSError:
                continue
        else:
            self.socket.close()
            raise RuntimeError("无法分配本机工作端口，请稍后重新打开 MTools")
        self.port = self.socket.getsockname()[1]
        self.origin = f"http://127.0.0.1:{self.port}"
        self.token = secrets.token_urlsafe(32)
        self.settings = settings.model_copy(
            update={
                "host": "127.0.0.1",
                "port": self.port,
                "mode": "desktop",
                "allowed_hosts": ["127.0.0.1"],
                "allowed_origins": [self.origin],
            }
        )
        self.app = create_app(self.settings, desktop_token=self.token)
        self.server = uvicorn.Server(
            uvicorn.Config(
                self.app,
                host="127.0.0.1",
                port=self.port,
                access_log=False,
                log_config=None,
                log_level="warning",
                timeout_graceful_shutdown=8,
            )
        )
        self.thread = threading.Thread(target=self.server.run, kwargs={"sockets": [self.socket]})

    def start(self) -> None:
        self.thread.start()
        deadline = time.monotonic() + 15
        probe = threading.Event()
        while not self.server.started:
            if not self.thread.is_alive() or time.monotonic() > deadline:
                self.close()
                raise RuntimeError("MTools 启动未完成，请检查应用目录是否可写后重新打开")
            probe.wait(0.03)

    def close(self, *, drain: bool = False) -> None:
        self.app.state.drain_media = drain
        self.server.should_exit = True
        if self.thread.ident is not None:
            self.thread.join(timeout=None if drain else 12)
        self.socket.close()
        if self.thread.is_alive():
            raise RuntimeError("MTools 正在结束处理中工作，请稍后再打开")

    def has_active_work(self) -> bool:
        state = self.app.state
        media = getattr(state, "media", None)
        lan = getattr(state, "lan", None)
        return bool((media and media.has_pending_jobs()) or (lan and lan.has_active_transfers()))

    def trusted_url(self, url: str) -> bool:
        candidate = urlsplit(url)
        return f"{candidate.scheme}://{candidate.netloc}" == self.origin


class DesktopBridge:
    """由桌面原生窗口挑选用户主动选择的本机媒体文件。"""

    def __init__(self, window: Any = None) -> None:
        self._window = window
        self._idle = DesktopIdle()

    def record_desktop_activity(self, editing: bool) -> None:
        if isinstance(editing, bool):
            self._idle.record(editing)

    def select_media_file(self, kind: str) -> str | None:
        import webview

        filters = {
            "image": ("图片文件 (*.png;*.jpg;*.jpeg;*.webp)",),
            "video": ("视频文件 (*.mp4;*.mov;*.mkv;*.webm)",),
            "audio": ("音频文件 (*.mp3;*.wav;*.flac;*.ogg;*.m4a)",),
            "subtitle": ("字幕文件 (*.srt;*.vtt)",),
            "speech": ("音视频 (*.mp3;*.wav;*.flac;*.ogg;*.m4a;*.mp4;*.mov;*.mkv;*.webm)",),
        }
        if kind not in filters or self._window is None:
            raise ValueError("不支持此媒体类型")
        selected = self._window.create_file_dialog(
            webview.FileDialog.OPEN, allow_multiple=False, file_types=filters[kind]
        )
        return str(selected[0]) if selected else None


def run_desktop(settings: Settings) -> None:
    """在 Windows WebView2 窗口内运行同一前端，不启动常规浏览器。"""
    if sys.platform != "win32":
        raise RuntimeError("此桌面版本目前支持 Windows，请使用已验证的运行环境")
    import webview

    ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("MTools.Desktop")
    icon_root = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parents[5]))
    icon = icon_root / (
        "branding/mtools.ico" if getattr(sys, "frozen", False) else "assets/mtools.ico"
    )
    if not icon.is_file():
        raise RuntimeError("软件图标文件不完整，请重新构建或安装完整目录包")

    if not (settings.web_dir / "index.html").is_file():
        raise RuntimeError("软件界面文件不完整，请重新安装或完成桌面构建")
    service = DesktopService(settings)
    loaded = False
    stopped = threading.Event()
    try:
        service.start()
        bridge = DesktopBridge()
        window = webview.create_window(
            "MTools",
            service.origin,
            width=1280,
            height=850,
            min_size=(720, 540),
            text_select=True,
            zoomable=True,
            js_api=bridge,
        )
        if window is None:
            raise RuntimeError("无法创建应用窗口，请检查 Windows WebView2 运行环境")
        bridge._window = window

        def protect_request(request: Any) -> None:
            if service.trusted_url(str(request.url)):
                request.headers["X-MTools-Desktop"] = service.token

        def protect_navigation() -> None:
            native: Any = window.native

            def navigate(sender: Any, event: Any) -> None:
                if not service.trusted_url(str(event.Uri)):
                    event.Cancel = True

            def new_window(sender: Any, event: Any) -> None:
                event.Handled = True

            def bind() -> None:
                core = native.webview.CoreWebView2
                core.NavigationStarting += navigate
                core.NewWindowRequested += new_window

            native.Invoke(import_module("System").Action(bind))

        def watch_idle() -> None:
            while not stopped.wait(10):
                try:
                    if retire_idle_desktop(
                        bridge._idle, service, window.destroy, DESKTOP_IDLE_SECONDS
                    ):
                        return
                except Exception:
                    continue

        def track_activity() -> None:
            window.evaluate_js(IDLE_EVENT_SCRIPT)

        window.events.request_sent += protect_request
        window.events.loaded += protect_navigation
        window.events.loaded += track_activity
        window.events.closed += stopped.set
        threading.Thread(target=watch_idle, name="mtools-desktop-idle", daemon=True).start()
        webview.settings["ALLOW_DOWNLOADS"] = True
        webview.settings["ALLOW_FILE_URLS"] = False
        webview.settings["OPEN_EXTERNAL_LINKS_IN_BROWSER"] = False
        webview.settings["OPEN_DEVTOOLS_IN_DEBUG"] = False
        profile = settings.data_dir / "webview"
        profile.mkdir(parents=True, exist_ok=True)
        loaded = True
        webview.start(
            gui="edgechromium",
            debug=False,
            private_mode=False,
            storage_path=str(profile),
            icon=str(icon),
        )
    finally:
        stopped.set()
        service.close(drain=loaded)


def show_startup_error(message: str) -> None:
    if sys.platform == "win32":
        ctypes.windll.user32.MessageBoxW(0, message, "MTools 无法打开", 0x10)
    else:
        print(message, file=sys.stderr)


def bundled_web_dir() -> Path | None:
    if getattr(sys, "frozen", False):
        bundle: Any = sys
        return Path(bundle._MEIPASS) / "web"
    return None
