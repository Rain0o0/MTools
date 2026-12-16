"""提供本机 TOTP 管理；密钥使用 Windows 当前用户 DPAPI 加密。"""

import base64
import ctypes
import hashlib
import hmac
import json
import sqlite3
import struct
import sys
import time
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse
from uuid import uuid4

from mtools.contracts.models import AppError
from mtools.tools.tool_authenticator.qr_support import decode, open_image
from mtools.tools.tool_authenticator.schemas import AuthAccount, AuthParameters, AuthResult


def protect(data: bytes, decrypt: bool = False) -> bytes:
    """在当前 Windows 用户上下文封装 DPAPI，不允许交互提示。"""
    if sys.platform != "win32":
        raise AppError(503, "AUTH_PLATFORM", "身份验证器目前仅支持 Windows 本机")

    class Blob(ctypes.Structure):
        _fields_ = [("size", ctypes.c_ulong), ("data", ctypes.POINTER(ctypes.c_ubyte))]

    buffer = ctypes.create_string_buffer(data)
    source = Blob(len(data), ctypes.cast(buffer, ctypes.POINTER(ctypes.c_ubyte)))
    target = Blob()
    function = (
        ctypes.windll.crypt32.CryptUnprotectData
        if decrypt
        else ctypes.windll.crypt32.CryptProtectData
    )
    if not function(ctypes.byref(source), None, None, None, None, 1, ctypes.byref(target)):
        raise AppError(500, "AUTH_ENCRYPTION", "密钥加解密失败，请使用原 Windows 用户")
    try:
        return ctypes.string_at(target.data, target.size)
    finally:
        ctypes.windll.kernel32.LocalFree(ctypes.cast(target.data, ctypes.c_void_p))


def parse_uri(uri: str) -> dict[str, str | int]:
    """校验标准 TOTP URI，拒绝无法正确生成的算法和参数。"""
    parsed = urlparse(uri)
    if parsed.scheme != "otpauth" or parsed.netloc != "totp":
        raise ValueError("需要 otpauth://totp/ 二维码或 URI")
    params = parse_qs(parsed.query, keep_blank_values=True)
    if any(len(values) != 1 for values in params.values()):
        raise ValueError("URI 不允许重复参数")
    secret = params.get("secret", [""])[0].replace(" ", "").upper().rstrip("=")
    if not secret or len(secret) > 1024:
        raise ValueError("密钥为空或过长")
    base64.b32decode(secret + "=" * (-len(secret) % 8))
    algorithm = params.get("algorithm", ["SHA1"])[0].upper()
    digits = int(params.get("digits", ["6"])[0])
    period = int(params.get("period", ["30"])[0])
    if (
        algorithm not in {"SHA1", "SHA256", "SHA512"}
        or digits not in {6, 8}
        or not 1 <= period <= 300
    ):
        raise ValueError("只支持 SHA1/256/512、6/8 位和 1–300 秒周期")
    return {
        "secret": secret,
        "algorithm": algorithm,
        "digits": digits,
        "period": period,
        "issuer": params.get("issuer", [""])[0][:200],
        "label": unquote(parsed.path.lstrip("/"))[:200],
    }


def generate_code(config: dict[str, str | int], timestamp: int) -> tuple[str, int]:
    secret = str(config["secret"])
    key = base64.b32decode(secret + "=" * (-len(secret) % 8))
    period, digits = int(config["period"]), int(config["digits"])
    digest = hmac.new(
        key,
        struct.pack(">Q", timestamp // period),
        getattr(hashlib, str(config["algorithm"]).lower()),
    ).digest()
    offset = digest[-1] & 15
    number = struct.unpack(">I", digest[offset : offset + 4])[0] & 0x7FFFFFFF
    return str(number % 10**digits).zfill(digits), period - timestamp % period


class AuthenticatorService:
    """以 SQLite 事务保存账户，查询只返回元信息或显式请求的单个验证码。"""

    def __init__(self, data_dir: Path) -> None:
        self.path = data_dir / "authenticator" / "accounts.sqlite3"

    def execute(self, parameters: AuthParameters) -> AuthResult:
        try:
            return self._execute(parameters)
        except AppError:
            raise
        except (ValueError, KeyError, OSError, sqlite3.Error) as exc:
            raise AppError(422, "AUTH_INPUT", "操作失败：请检查图片、TOTP 参数或账户编号") from exc

    def _execute(self, p: AuthParameters) -> AuthResult:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with sqlite3.connect(self.path, timeout=5) as db:
            db.execute(
                "CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, remark TEXT, "
                "issuer TEXT, digits INTEGER, period INTEGER, payload BLOB)"
            )
            if p.action == "list":
                rows = db.execute(
                    "SELECT id,remark,issuer,digits,period FROM accounts ORDER BY rowid"
                ).fetchall()
                if sys.stderr is not None:
                    print(
                        json.dumps(
                            {
                                "event": "authenticator_list",
                                "database": str(self.path.resolve()),
                                "account_count": len(rows),
                            }
                        ),
                        file=sys.stderr,
                        flush=True,
                    )
                return AuthResult(
                    storage_path=str(self.path.resolve()),
                    items=[
                        AuthAccount(
                            account_id=r[0], remark=r[1], issuer=r[2], digits=r[3], period=r[4]
                        )
                        for r in rows
                    ],
                )
            if p.action in {"scan", "add"}:
                uri = p.uri
                if p.action == "scan":
                    raw = base64.b64decode(p.image_base64, validate=True)
                    codes = [
                        x.data.decode("utf-8")
                        for x in decode(open_image(raw))
                        if x.data.startswith(b"otpauth://totp/")
                    ]
                    if len(codes) != 1:
                        raise ValueError("图片必须包含一个 TOTP 二维码")
                    uri = codes[0]
                config = parse_uri(uri)
                account_id = uuid4().hex
                payload = protect(json.dumps(config).encode("utf-8"))
                db.execute(
                    "INSERT INTO accounts VALUES (?,?,?,?,?,?)",
                    (
                        account_id,
                        p.remark or config["label"],
                        config["issuer"],
                        config["digits"],
                        config["period"],
                        payload,
                    ),
                )
                return AuthResult(account_id=account_id, message="账户已保存（Windows 用户加密）")
            row = db.execute("SELECT payload FROM accounts WHERE id=?", (p.account_id,)).fetchone()
            if row is None:
                raise AppError(404, "AUTH_NOT_FOUND", "找不到此账户")
            if p.action == "code":
                config = json.loads(protect(row[0], decrypt=True))
                code, remaining = generate_code(config, int(time.time()))
                return AuthResult(account_id=p.account_id, code=code, remaining=remaining)
            if p.action == "rename":
                if not p.remark.strip():
                    raise ValueError("备注不能为空")
                db.execute("UPDATE accounts SET remark=? WHERE id=?", (p.remark, p.account_id))
                return AuthResult(message="备注已更新")
            db.execute("DELETE FROM accounts WHERE id=?", (p.account_id,))
            return AuthResult(message="账户已删除")
