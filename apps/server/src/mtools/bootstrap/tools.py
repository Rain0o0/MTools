from collections.abc import Callable
from importlib.resources import files
from typing import cast

from pydantic import BaseModel

from mtools.bootstrap.config import Settings
from mtools.contracts.audio_studio import StudioEnvironment, StudioTask
from mtools.contracts.image_cutout import CutoutEnvironment, CutoutImage, InstallCutout
from mtools.contracts.media import (
    Artifact,
    ArtifactChunk,
    ArtifactList,
    AudioEdit,
    EmptyParameters,
    ImageEdit,
    ImportMedia,
    Job,
    JobList,
    MediaEnvironment,
    ReadArtifact,
    ResourceRef,
    VideoEdit,
    VideoSceneDetect,
)
from mtools.contracts.media_tasks import (
    SpeechEnvironment,
    SpeechTranscribe,
    SubtitleSpeech,
    VideoConcat,
)
from mtools.contracts.models import AppError, Manifest
from mtools.platform.media_workspace import MediaWorkspace
from mtools.platform.registry import OperationHandler, ToolRegistration, ToolRegistry
from mtools.tools.tool_authenticator.schemas import AuthParameters, AuthResult
from mtools.tools.tool_authenticator.service import AuthenticatorService
from mtools.tools.tool_credential_vault.schemas import VaultParameters, VaultResult
from mtools.tools.tool_credential_vault.service import VaultService
from mtools.tools.tool_json_formatter.schemas import JsonParameters, JsonResult
from mtools.tools.tool_json_formatter.service import format_json
from mtools.tools.tool_json_lines.schemas import JsonLinesParameters, JsonLinesResult
from mtools.tools.tool_json_lines.service import convert_lines
from mtools.tools.tool_lan_transfer.schemas import LanRef, LanStart, LanTransfer
from mtools.tools.tool_lan_transfer.service import LanTransferService
from mtools.tools.tool_text_codec.schemas import CodecParameters, CodecResult
from mtools.tools.tool_text_codec.service import transform_text
from mtools.tools.tool_text_diff.schemas import DiffParameters, DiffResult
from mtools.tools.tool_text_diff.service import compare_text


def json_operation(parameters: BaseModel) -> JsonResult:
    return format_json(cast(JsonParameters, parameters))


def diff_operation(parameters: BaseModel) -> DiffResult:
    return compare_text(cast(DiffParameters, parameters))


def lines_operation(parameters: BaseModel) -> JsonLinesResult:
    return convert_lines(cast(JsonLinesParameters, parameters))


def codec_operation(parameters: BaseModel) -> CodecResult:
    return transform_text(cast(CodecParameters, parameters))


def lan_unavailable(parameters: BaseModel) -> BaseModel:
    raise AppError(503, "LAN_UNAVAILABLE", "局域网工具初始化失败，请检查数据目录权限")


def assemble_tools(
    settings: Settings,
    media: MediaWorkspace | None = None,
    lan: LanTransferService | None = None,
    *,
    deferred_media: Callable[[], MediaWorkspace] | None = None,
    deferred_lan: Callable[[], LanTransferService] | None = None,
) -> ToolRegistry:
    def local_media() -> MediaWorkspace:
        if deferred_media is not None:
            return deferred_media()
        assert media is not None
        return media

    def local_lan() -> LanTransferService:
        if deferred_lan is not None:
            return deferred_lan()
        assert lan is not None
        return lan

    bindings = [
        ("json_formatter", "format", OperationHandler(JsonParameters, JsonResult, json_operation)),
        ("text_diff", "compare", OperationHandler(DiffParameters, DiffResult, diff_operation)),
        (
            "json_lines",
            "convert",
            OperationHandler(JsonLinesParameters, JsonLinesResult, lines_operation),
        ),
        (
            "text_codec",
            "transform",
            OperationHandler(CodecParameters, CodecResult, codec_operation),
        ),
    ]
    registrations = [
        ToolRegistration(
            Manifest.model_validate_json(
                files(f"mtools.tools.tool_{package}").joinpath("manifest.json").read_text("utf-8")
            ),
            {operation: handler},
        )
        for package, operation, handler in bindings
    ]
    vault = VaultService(settings.credential_vault_data_dir or settings.data_dir)
    registrations.append(
        ToolRegistration(
            Manifest.model_validate_json(
                files("mtools.tools.tool_credential_vault")
                .joinpath("manifest.json")
                .read_text("utf-8")
            ),
            {
                "manage": OperationHandler(
                    VaultParameters, VaultResult, lambda p: vault.execute(cast(VaultParameters, p))
                )
            },
        )
    )
    authenticator = AuthenticatorService(settings.authenticator_data_dir or settings.data_dir)
    registrations.append(
        ToolRegistration(
            Manifest.model_validate_json(
                files("mtools.tools.tool_authenticator")
                .joinpath("manifest.json")
                .read_text("utf-8")
            ),
            {
                "manage": OperationHandler(
                    AuthParameters,
                    AuthResult,
                    lambda p: authenticator.execute(cast(AuthParameters, p)),
                )
            },
        )
    )
    if media or deferred_media:
        for package, model in (
            ("image_editor", ImageEdit),
            ("video_editor", VideoEdit),
            ("audio_editor", AudioEdit),
        ):
            tool_id = package.replace("_", "-")

            def submit(parameters: BaseModel, target: str = tool_id) -> Job:
                return local_media().submit(
                    target, cast(ImageEdit | VideoEdit | AudioEdit, parameters)
                )

            handlers = {"edit": OperationHandler(model, Job, submit)}
            if tool_id == "image-editor":
                handlers["cutout"] = OperationHandler(
                    CutoutImage,
                    Job,
                    lambda p: local_media().submit("image-editor", cast(CutoutImage, p)),
                )
                handlers["install-cutout"] = OperationHandler(
                    InstallCutout,
                    Job,
                    lambda p: local_media().submit("image-editor", cast(InstallCutout, p)),
                )
                handlers["cutout-environment"] = OperationHandler(
                    EmptyParameters, CutoutEnvironment, lambda p: local_media().cutout.environment()
                )
            if tool_id == "video-editor":
                handlers["detect-scenes"] = OperationHandler(
                    VideoSceneDetect,
                    Job,
                    lambda p: local_media().submit("video-editor", cast(VideoSceneDetect, p)),
                )
            registrations.append(
                ToolRegistration(
                    Manifest.model_validate_json(
                        files(f"mtools.tools.tool_{package}")
                        .joinpath("manifest.json")
                        .read_text("utf-8")
                    ),
                    handlers,
                )
            )
        registrations.append(
            ToolRegistration(
                Manifest.model_validate_json(
                    files("mtools.tools.tool_media_library")
                    .joinpath("manifest.json")
                    .read_text("utf-8")
                ),
                {
                    "environment": OperationHandler(
                        EmptyParameters, MediaEnvironment, lambda p: local_media().environment()
                    ),
                    "import": OperationHandler(
                        ImportMedia,
                        Artifact,
                        lambda p: local_media().import_base64(
                            cast(ImportMedia, p).name, cast(ImportMedia, p).content_base64
                        ),
                    ),
                    "read": OperationHandler(
                        ReadArtifact,
                        ArtifactChunk,
                        lambda p: local_media().read(
                            cast(ReadArtifact, p).artifact_id, cast(ReadArtifact, p).offset
                        ),
                    ),
                    "sources": OperationHandler(
                        EmptyParameters, ArtifactList, lambda p: local_media().list_sources()
                    ),
                    "jobs": OperationHandler(
                        EmptyParameters, JobList, lambda p: local_media().list_jobs()
                    ),
                    "status": OperationHandler(
                        ResourceRef,
                        Job,
                        lambda p: local_media().get_job(cast(ResourceRef, p).resource_id),
                    ),
                    "cancel": OperationHandler(
                        ResourceRef,
                        Job,
                        lambda p: local_media().cancel_job(cast(ResourceRef, p).resource_id),
                    ),
                    "clear": OperationHandler(
                        EmptyParameters, JobList, lambda p: local_media().clear()
                    ),
                },
            )
        )
        for package, task_model, operation in (
            ("video_concat", VideoConcat, "concat"),
            ("speech_transcriber", SpeechTranscribe, "transcribe"),
            ("subtitle_speaker", SubtitleSpeech, "synthesize"),
            ("audio_studio", StudioTask, "run"),
        ):

            def submit_task(parameters: BaseModel, target: str = package.replace("_", "-")) -> Job:
                return local_media().submit(
                    target,
                    cast(VideoConcat | SpeechTranscribe | SubtitleSpeech | StudioTask, parameters),
                )

            handlers = {operation: OperationHandler(task_model, Job, submit_task)}
            if package == "audio_studio":
                handlers["environment"] = OperationHandler(
                    EmptyParameters, StudioEnvironment, lambda p: local_media().studio.environment()
                )
            elif package != "video_concat":
                handlers["environment"] = OperationHandler(
                    EmptyParameters, SpeechEnvironment, lambda p: local_media().speech.environment()
                )
            registrations.append(
                ToolRegistration(
                    Manifest.model_validate_json(
                        files(f"mtools.tools.tool_{package}")
                        .joinpath("manifest.json")
                        .read_text("utf-8")
                    ),
                    handlers,
                )
            )
    if lan or deferred_lan:
        registrations.append(
            ToolRegistration(
                Manifest.model_validate_json(
                    files("mtools.tools.tool_lan_transfer")
                    .joinpath("manifest.json")
                    .read_text("utf-8")
                ),
                {
                    "start": OperationHandler(
                        LanStart, LanTransfer, lambda p: local_lan().start(cast(LanStart, p))
                    ),
                    "status": OperationHandler(
                        LanRef, LanTransfer, lambda p: local_lan().status(cast(LanRef, p))
                    ),
                    "stop": OperationHandler(
                        LanRef, LanTransfer, lambda p: local_lan().stop(cast(LanRef, p))
                    ),
                },
            )
        )
    elif media or deferred_media:
        registrations.append(
            ToolRegistration(
                Manifest.model_validate_json(
                    files("mtools.tools.tool_lan_transfer")
                    .joinpath("manifest.json")
                    .read_text("utf-8")
                ),
                {
                    "start": OperationHandler(LanStart, LanTransfer, lan_unavailable),
                    "status": OperationHandler(LanRef, LanTransfer, lan_unavailable),
                    "stop": OperationHandler(LanRef, LanTransfer, lan_unavailable),
                },
            )
        )
    registry = ToolRegistry(
        registrations,
        settings.mode,
        settings.disabled_tools,
        {
            "filesystem": False,
            "network": False,
            "clipboard": False,
            "lan-transfer": settings.mode != "docker-web",
        },
    )
    if media and lan is None and registry.entries["lan-transfer"].status == "available":
        entry = registry.entries["lan-transfer"]
        entry.status, entry.reason, entry.available_operations = (
            "unavailable",
            "局域网工具初始化失败，请检查数据目录权限",
            [],
        )
    if media and not media.process.available:
        image = registry.entries["image-editor"]
        image.available_operations = [op for op in image.available_operations if op != "edit"]
        for tool_id in (
            "video-editor",
            "audio-editor",
            "video-concat",
            "speech-transcriber",
            "subtitle-speaker",
            "audio-studio",
        ):
            entry = registry.entries[tool_id]
            if entry.status == "available":
                entry.status, entry.reason, entry.available_operations = (
                    "unavailable",
                    media.process.environment.message,
                    [],
                )
    return registry
