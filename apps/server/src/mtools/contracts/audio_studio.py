"""音频创作的白名单、选装操作与队列契约。"""

from typing import Literal

from pydantic import Field, model_validator

from mtools.contracts.media import ResourceId
from mtools.contracts.models import Contract

ModelId = Literal[
    "kokoro-82m-q8",
    "voxcpm2-q8",
    "index-2.5-q8",
    "cosyvoice3-0.5b-q8",
    "stable-audio-3-small-sfx-q8",
    "stable-audio-3-medium-q8",
    "ace-step-1.5-turbo-q8",
]
MODELS: dict[ModelId, tuple[str, str]] = {
    "kokoro-82m-q8": ("轻量朗读 · Kokoro", "190 MB"),
    "voxcpm2-q8": ("声音设计与克隆 · VoxCPM2", "2.96 GB"),
    "index-2.5-q8": ("情绪配音 · IndexTTS 2.5", "3.50 GB"),
    "cosyvoice3-0.5b-q8": ("方言配音 · CosyVoice 3", "2.26 GB"),
    "stable-audio-3-small-sfx-q8": ("游戏音效 · Stable Audio", "1.68 GB"),
    "stable-audio-3-medium-q8": ("背景音乐 · Stable Audio", "3.58 GB"),
    "ace-step-1.5-turbo-q8": ("歌曲 · ACE-Step", "6.19 GB"),
}


class StudioModel(Contract):
    id: ModelId
    label: str
    size: str
    installed: bool


class StudioEnvironment(Contract):
    available: bool
    engine: str
    message: str
    models: list[StudioModel]


class StudioTask(Contract):
    action: Literal["generate", "download", "setup"]
    model: ModelId | None = None
    backend: Literal["cpu", "cuda", "vulkan", "metal"] | None = None
    allow_network: bool = False
    text: str = Field(default="", max_length=4000)
    style: str = Field(default="", max_length=300)
    lyrics: str = Field(default="", max_length=3000)
    seconds: int | None = Field(default=None, ge=1, le=120)
    artifact_id: ResourceId | None = None
    voice_consent: bool = False

    @model_validator(mode="after")
    def validate_task(self) -> "StudioTask":
        if self.action != "generate":
            if not self.allow_network or any(
                (
                    self.text,
                    self.style,
                    self.lyrics,
                    self.seconds,
                    self.artifact_id,
                    self.voice_consent,
                )
            ):
                raise ValueError("安装需明确允许联网，且不能附带创作内容")
            if (self.action == "setup") != bool(self.backend) or (
                self.action == "download"
            ) != bool(self.model):
                raise ValueError("安装内核只指定 backend，下载模型只指定 model")
            return self
        if not self.model or self.backend or self.allow_network or not self.text.strip():
            raise ValueError("本地生成需要模型和正文，不接受联网或切换内核")
        if any("\x00" in s for s in [self.text, self.style, self.lyrics]):
            raise ValueError("内容中不能包含空字符")
        if self.artifact_id and (
            not self.voice_consent
            or self.model not in ("voxcpm2-q8", "index-2.5-q8", "cosyvoice3-0.5b-q8")
        ):
            raise ValueError("请确认拥有参考声音授权并使用支持克隆的模型")
        if self.model in ("index-2.5-q8", "cosyvoice3-0.5b-q8") and not self.artifact_id:
            raise ValueError("该模型需要参考音频")
        if self.style and (
            self.model not in ("voxcpm2-q8", "index-2.5-q8", "cosyvoice3-0.5b-q8")
            or (self.model == "voxcpm2-q8" and self.artifact_id)
        ):
            raise ValueError("该模式不支持演绎指令")
        if self.lyrics and self.model != "ace-step-1.5-turbo-q8":
            raise ValueError("歌词仅支持歌曲模型")
        if self.seconds and not self.model.startswith(("stable-", "ace-")):
            raise ValueError("语音长度由正文决定")
        return self


class StudioExecute(Contract):
    contract_version: Literal[1] = 1
    parameters: StudioTask
