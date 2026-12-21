"""Optional cutout operation and install contracts."""

from typing import Literal

from pydantic import Field, model_validator

from mtools.contracts.media import ResourceId
from mtools.contracts.models import Contract


class CutoutImage(Contract):
    artifact_id: ResourceId | None = None
    source_path: str | None = Field(default=None, min_length=1, max_length=32768)
    user_authorization: str | None = Field(default=None, min_length=1, max_length=1000)

    @model_validator(mode="after")
    def validate_source(self) -> "CutoutImage":
        if (self.artifact_id is None) == (self.source_path is None):
            raise ValueError("必须且只能指定 artifact_id 或 source_path")
        return self


class InstallCutout(Contract):
    allow_network: Literal[True] = Field(description="仅当用户明确同意下载和安装可选组件时填 true")


class CutoutEnvironment(Contract):
    supported: bool
    installed: bool
    download_bytes: int = Field(ge=0)
    message: str


class CutoutExecute(Contract):
    contract_version: Literal[1] = 1
    parameters: CutoutImage


class CutoutInstallExecute(Contract):
    contract_version: Literal[1] = 1
    parameters: InstallCutout
