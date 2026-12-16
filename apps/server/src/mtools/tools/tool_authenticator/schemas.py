from typing import Literal

from pydantic import Field

from mtools.contracts.models import Contract


class AuthParameters(Contract):
    action: Literal["list", "scan", "add", "code", "rename", "delete"] = "list"
    account_id: str = Field(default="", max_length=36)
    remark: str = Field(default="", max_length=200)
    uri: str = Field(default="", max_length=4096, repr=False)
    image_base64: str = Field(default="", max_length=699052, repr=False)


class AuthExecuteRequest(Contract):
    contract_version: Literal[1] = 1
    parameters: AuthParameters


class AuthAccount(Contract):
    account_id: str
    remark: str
    issuer: str
    digits: int
    period: int


class AuthResult(Contract):
    storage_path: str = ""
    items: list[AuthAccount] = Field(default_factory=list)
    account_id: str = ""
    code: str = ""
    remaining: int = 0
    message: str = ""
