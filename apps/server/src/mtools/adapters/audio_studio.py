"""受限调用 YoVoice CLI；不启动额外 HTTP 或 MCP 服务。"""

import json
import os
import subprocess
import tempfile
import threading
import time
from pathlib import Path

from mtools.adapters.media_process import process_options
from mtools.contracts.audio_studio import MODELS, StudioEnvironment, StudioModel, StudioTask
from mtools.contracts.models import AppError


def generation_args(
    task: StudioTask, folder: Path, output: Path, reference: Path | None
) -> list[str]:
    """正文与歌词经临时文件传递，不允许调用方传递任意选项。"""
    model = task.model
    assert model
    text = folder / "prompt.txt"
    text.write_text(task.text, "utf-8")
    args = ["generate", "--model", model, "--text-file", str(text), "--output", str(output)]
    if reference:
        args.extend(["--reference", str(reference)])
    if model == "voxcpm2-q8":
        args.extend(["--vox-mode", "clone" if reference else "design"])
    if model == "kokoro-82m-q8":
        args.extend(["--speaker", "zf_xiaobei"])
    if task.style:
        if model == "index-2.5-q8":
            args.extend(["--emotion-mode", "text", "--emotion-text", task.style])
        else:
            args.extend(["--voice-description", task.style])
    if model.startswith(("stable-", "ace-")):
        args.extend(["--option", f"duration_seconds={task.seconds or 10}"])
    if model.startswith("ace-"):
        if task.lyrics:
            lyrics = folder / "lyrics.txt"
            lyrics.write_text(task.lyrics, "utf-8")
            args.extend(["--lyrics-file", str(lyrics), "--language", "zh"])
        else:
            args.append("--instrumental")
    return args


class AudioStudio:
    """仅使用管理员指定的本地程序目录与专用模型库。"""

    def __init__(self, home: Path):
        self.home = home.resolve()
        self.exe = self.home / ("yovoice.exe" if os.name == "nt" else "yovoice")
        self.data = self.home / "data"

    def command(self, args: list[str]) -> list[str]:
        return [str(self.exe), *args, "--data-dir", str(self.data)]

    def environment(self) -> StudioEnvironment:
        engine = ""
        installed: set[str] = set()
        available = False
        message = "未找到 YoVoice CLI 0.10.0；请配置 MTOOLS_YOVOICE_HOME 并重启。"
        if self.exe.is_file():
            try:
                result = subprocess.run(
                    self.command(["status", "--json"]),
                    stdin=subprocess.DEVNULL,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.DEVNULL,
                    check=True,
                    timeout=7,
                    **process_options(),
                )
                state = json.loads(result.stdout)["state"]
                installed = {
                    item["id"]
                    for item in state["models"]
                    if item.get("path") and Path(item["path"]).is_file()
                }
                if state.get("runtimePath") and Path(state["runtimePath"]).is_file():
                    engine = f"{state['runtimeBackend']} {state['runtimeVersion']}"
                available = True
                message = "本地内核已安装" if engine else "先安装推理内核，再下载需要的模型。"
            except (OSError, subprocess.SubprocessError, KeyError, TypeError, ValueError):
                message = "模型库正忙或 CLI 不兼容，请稍后刷新。"
        return StudioEnvironment(
            available=available,
            engine=engine,
            message=message,
            models=[
                StudioModel(id=key, label=label, size=size, installed=key in installed)
                for key, (label, size) in MODELS.items()
            ],
        )

    def run(
        self, task: StudioTask, output: Path, reference: Path | None, cancel: threading.Event
    ) -> None:
        env = self.environment()
        if not env.available:
            raise AppError(503, "STUDIO_UNAVAILABLE", env.message)
        with tempfile.TemporaryDirectory(dir=self.data) as directory:
            if task.action == "generate":
                if not env.engine or not any(
                    m.id == task.model and m.installed for m in env.models
                ):
                    raise AppError(422, "STUDIO_NOT_READY", "请先安装本地内核并下载所选模型")
                args = generation_args(task, Path(directory), output, reference)
            elif task.action == "download":
                args = ["models", "download", str(task.model)]
            else:
                args = ["setup", "--backend", str(task.backend)]
            self.execute(args, cancel)

    def execute(self, args: list[str], cancel: threading.Event) -> None:
        if cancel.is_set():
            raise AppError(409, "JOB_CANCELLED", "任务已取消")
        deadline = time.monotonic() + (900 if args[0] == "generate" else 3600)
        with subprocess.Popen(
            self.command(args),
            stdin=subprocess.DEVNULL,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            **process_options(),
        ) as child:
            try:
                while child.poll() is None:
                    if cancel.wait(0.2):
                        raise AppError(409, "JOB_CANCELLED", "任务已取消")
                    if time.monotonic() > deadline:
                        raise AppError(
                            504, "STUDIO_TIMEOUT", "音频任务超时，请检查下载网络或缩短输入"
                        )
                if child.returncode:
                    message = (
                        "生成失败，请检查参考音频、模型和显存"
                        if args[0] == "generate"
                        else "安装失败，请检查网络、磁盘空间与后端兼容性"
                    )
                    raise AppError(422, "STUDIO_FAILED", message)
            finally:
                if child.poll() is None:
                    child.kill()
                    child.wait(timeout=5)
