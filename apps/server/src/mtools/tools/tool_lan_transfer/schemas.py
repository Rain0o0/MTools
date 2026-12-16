from datetime import datetime
from ipaddress import IPv4Address
from pathlib import Path
from typing import Literal, Self

from pydantic import Field, model_validator

from mtools.contracts.models import Contract


class LanFileRegistration(Contract):
    path: str = Field(min_length=1, max_length=32767)
    shared_with_ai: bool = False


class LanFile(Contract):
    file_id: str
    name: str
    size: int
    shared_with_ai: bool


class LanStart(Contract):
    file_id: str | None = Field(default=None, pattern=r"^[a-f0-9]{32}$")
    source_path: str | None = Field(default=None, min_length=1, max_length=32767)
    bind_ip: IPv4Address
    peer_ip: IPv4Address
    ttl_minutes: int = Field(default=30, ge=1, le=240)
    allow_unencrypted: Literal[True]

    @model_validator(mode="after")
    def single_local_source(self) -> Self:
        """只做来源互斥和本机路径语法校验，不在模型校验中探测文件。"""
        if (self.file_id is None) == (self.source_path is None):
            raise ValueError("file_id 与 source_path 必须且只能提供一个")
        if self.source_path is not None:
            value = self.source_path
            if (
                not Path(value).is_absolute()
                or value.startswith(("\\\\", "//"))
                or ":" in value[2:]
            ):
                raise ValueError("source_path 只接受本机绝对文件路径")
        return self


class LanRef(Contract):
    transfer_id: str = Field(pattern=r"^[a-f0-9]{32}$")


class LanTransfer(Contract):
    transfer_id: str
    name: str
    size: int
    download_url: str
    peer_ip: str
    expires_at: datetime
    status: Literal["active", "stopped", "expired"]
    bytes_sent: int
    active_downloads: int


class LanStartExecute(Contract):
    contract_version: Literal[1]
    parameters: LanStart


class LanRefExecute(Contract):
    contract_version: Literal[1]
    parameters: LanRef
