from typing import Literal

from pydantic import AwareDatetime, Field, SecretStr

from mtools.contracts.models import Contract


class Credential(Contract):
    id: str = ""
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(default="", max_length=10000)
    kind: Literal["text", "file", "image"] = "text"
    content: str = Field(default="", repr=False)
    filename: str = Field(default="", max_length=255)
    created_at: AwareDatetime | None = None
    updated_at: AwareDatetime | None = None
    expires_at: AwareDatetime | None = None
    expired: bool = False


class VaultParameters(Contract):
    action: Literal[
        "status",
        "create",
        "unlock",
        "lock",
        "add",
        "list",
        "read",
        "update",
        "delete",
        "export",
        "restore",
    ]
    password: SecretStr = Field(default=SecretStr(""), max_length=1024)
    token: str = Field(default="", max_length=128, repr=False)
    record: Credential | None = None
    record_id: str = Field(default="", max_length=36)
    bundle: str = Field(default="", repr=False)
    offset: int = Field(default=0, ge=0)
    query: str = Field(default="", repr=False)
    preserve_content: bool = False


class VaultRequest(Contract):
    contract_version: Literal[1] = 1
    parameters: VaultParameters


class VaultResult(Contract):
    initialized: bool = True
    token: str = Field(default="", repr=False)
    items: list[Credential] = Field(default_factory=list)
    record_id: str = ""
    total: int = 0
    next_offset: int | None = None
    bundle: str = Field(default="", repr=False)
    message: str = ""
