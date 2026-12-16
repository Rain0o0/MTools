import base64
import json
import os
import secrets
import threading
import time
from datetime import UTC, datetime
from pathlib import Path
from typing import NotRequired, TypedDict
from uuid import uuid4

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding, rsa
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.scrypt import Scrypt
from filelock import FileLock, Timeout
from pydantic import TypeAdapter

from mtools.contracts.models import AppError
from mtools.platform.invocation import actor
from mtools.tools.tool_credential_vault.schemas import Credential, VaultParameters, VaultResult
from mtools.tools.tool_credential_vault.search import SearchIndex

AAD = b"MTools-vault-v1"


class EncryptedRecord(TypedDict):
    id: str
    key: str
    data: str
    metadata: NotRequired[str]


class Envelope(TypedDict):
    version: int
    salt: str
    public: str
    private: str
    records: list[EncryptedRecord]


ENVELOPE = TypeAdapter(Envelope)


def encode(value: bytes) -> str:
    return base64.b64encode(value).decode("ascii")


def decode(value: str) -> bytes:
    return base64.b64decode(value, validate=True)


def seal(key: bytes, value: bytes, aad: bytes = AAD) -> str:
    nonce = os.urandom(12)
    return encode(nonce + AESGCM(key).encrypt(nonce, value, aad))


def unseal(key: bytes, value: str, aad: bytes = AAD) -> bytes:
    raw = decode(value)
    return AESGCM(key).decrypt(raw[:12], raw[12:], aad)


def derive(password: str, salt: bytes) -> bytes:
    return Scrypt(salt=salt, length=32, n=2**17, r=8, p=1).derive(password.encode("utf-8"))


class VaultService:
    """使用密码包裹私钥、公钥只写导入和独立会话保护可迁移的加密凭据库。"""

    def __init__(self, data_dir: Path) -> None:
        self.path = data_dir / "credential-vault" / "vault.json"
        self.guard = threading.RLock()
        self.sessions: dict[str, tuple[str, float, rsa.RSAPrivateKey]] = {}
        self.failures = 0
        self.retry_at = 0.0
        self.index = SearchIndex()
        self._indexed_envelope: Envelope | None = None
        self._cached_envelope: Envelope | None = None
        self._file_signature: tuple[int, int, int, int] | None = None

    def _signature(self) -> tuple[int, int, int, int]:
        stat = self.path.stat()
        return stat.st_mtime_ns, stat.st_ctime_ns, stat.st_size, stat.st_ino

    def _load(self) -> Envelope:
        signature = self._signature()
        if self._cached_envelope is not None and signature == self._file_signature:
            return self._cached_envelope
        try:
            value = ENVELOPE.validate_json(self.path.read_bytes())
        except ValueError as exc:
            raise AppError(422, "VAULT_FORMAT", "凭据库损坏，请使用备份恢复") from exc
        if value.get("version") != 1:
            raise AppError(422, "VAULT_FORMAT", "不支持此凭据库版本")
        self._cached_envelope = value
        self._file_signature = signature
        self._indexed_envelope = None
        self.index.clear()
        return value

    def _save(self, value: Envelope) -> None:
        payload = json.dumps(value, ensure_ascii=False).encode("utf-8")
        self.path.parent.mkdir(parents=True, exist_ok=True)
        temporary = self.path.with_suffix(".tmp")
        try:
            with temporary.open("wb") as stream:
                os.chmod(temporary, 0o600)
                stream.write(payload)
                stream.flush()
                os.fsync(stream.fileno())
            os.replace(temporary, self.path)
        except BaseException:
            self._cached_envelope = None
            self._indexed_envelope = None
            raise
        finally:
            temporary.unlink(missing_ok=True)
        self._cached_envelope = value
        self._file_signature = self._signature()
        self._indexed_envelope = None

    def _private(self, value: Envelope, password: str) -> rsa.RSAPrivateKey:
        if time.monotonic() < self.retry_at:
            raise AppError(429, "VAULT_RETRY", "密码尝试过于频繁，请稍后重试")
        try:
            raw = unseal(derive(password, decode(value["salt"])), value["private"])
            key = serialization.load_der_private_key(raw, password=None)
            if not isinstance(key, rsa.RSAPrivateKey) or key.key_size != 3072:
                raise ValueError("invalid key")
            public = encode(
                key.public_key().public_bytes(
                    serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo
                )
            )
            if public != value["public"]:
                raise ValueError("key mismatch")
            self.failures = 0
            return key
        except (InvalidTag, ValueError, KeyError, TypeError) as exc:
            self.failures += 1
            self.retry_at = time.monotonic() + min(60, 2 ** min(self.failures, 6))
            raise AppError(401, "VAULT_PASSWORD", "密码错误或凭据库损坏") from exc

    def _session(self, token: str) -> rsa.RSAPrivateKey:
        now = time.monotonic()
        self.sessions = {k: v for k, v in self.sessions.items() if v[1] > now}
        session = self.sessions.get(token)
        if not self.sessions:
            self.index.clear()
            self._indexed_envelope = None
        if not session or session[0] != actor.get():
            raise AppError(401, "VAULT_LOCKED", "请先输入主密码解锁凭据库")
        return session[2]

    def _read(self, key: rsa.RSAPrivateKey, item: EncryptedRecord) -> Credential:
        secret = key.decrypt(
            decode(item["key"]),
            padding.OAEP(mgf=padding.MGF1(hashes.SHA256()), algorithm=hashes.SHA256(), label=AAD),
        )
        record = Credential.model_validate_json(unseal(secret, item["data"]))
        if record.id != item["id"]:
            raise AppError(422, "VAULT_FORMAT", "凭据标识不匹配")
        record.expired = record.expires_at is not None and record.expires_at <= datetime.now(UTC)
        return record

    def _expire(self, token: str) -> None:
        with self.guard:
            self.sessions.pop(token, None)
            if not self.sessions:
                self.index.clear()
                self._indexed_envelope = None

    def _metadata(self, key: rsa.RSAPrivateKey, item: EncryptedRecord) -> Credential:
        if "metadata" not in item:
            return self._read(key, item).model_copy(update={"content": ""})
        secret = key.decrypt(
            decode(item["key"]),
            padding.OAEP(mgf=padding.MGF1(hashes.SHA256()), algorithm=hashes.SHA256(), label=AAD),
        )
        record = Credential.model_validate_json(
            unseal(secret, item["metadata"], AAD + b":metadata")
        )
        if record.id != item["id"] or record.content:
            raise AppError(422, "VAULT_FORMAT", "凭据索引损坏")
        return record

    def _list(self, value: Envelope, key: rsa.RSAPrivateKey, p: VaultParameters) -> VaultResult:
        if self._indexed_envelope is not value:
            for item in value["records"]:
                source = (item["key"], item.get("metadata", item["data"]))
                if self.index.sources.get(item["id"]) != source:
                    self.index.put(self._metadata(key, item), source)
            self.index.reorder(item["id"] for item in value["records"])
            self._indexed_envelope = value
        ids = self.index.find(p.query)
        now = datetime.now(UTC)
        page: list[Credential] = []
        for record_id in ids[p.offset : p.offset + 50]:
            metadata = self.index.entries[record_id]
            expires_at = metadata.expires_at
            page.append(
                metadata.model_copy(
                    update={"expired": expires_at is not None and expires_at <= now}
                )
            )
        next_offset = p.offset + len(page)
        return VaultResult(
            items=page, total=len(ids), next_offset=next_offset if next_offset < len(ids) else None
        )

    def _encrypt(self, value: Envelope, record: Credential) -> EncryptedRecord:
        public = serialization.load_der_public_key(decode(value["public"]))
        if not isinstance(public, rsa.RSAPublicKey) or public.key_size != 3072:
            raise AppError(422, "VAULT_FORMAT", "凭据库公钥无效")
        secret = AESGCM.generate_key(bit_length=256)
        wrapped = public.encrypt(
            secret,
            padding.OAEP(mgf=padding.MGF1(hashes.SHA256()), algorithm=hashes.SHA256(), label=AAD),
        )
        return {
            "id": record.id,
            "key": encode(wrapped),
            "data": seal(secret, record.model_dump_json().encode("utf-8")),
            "metadata": seal(
                secret,
                record.model_copy(update={"content": ""}).model_dump_json().encode("utf-8"),
                AAD + b":metadata",
            ),
        }

    def execute(self, p: VaultParameters) -> VaultResult:
        with self.guard:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            try:
                with FileLock(str(self.path.with_suffix(".lock")), timeout=3):
                    return self._execute(p)
            except Timeout as exc:
                raise AppError(409, "VAULT_BUSY", "凭据库正被其他进程使用，请重试") from exc

    def _execute(self, p: VaultParameters) -> VaultResult:
        if p.action == "status":
            return VaultResult(initialized=self.path.exists())
        if p.action in {"create", "restore"}:
            if self.path.exists():
                raise AppError(409, "VAULT_EXISTS", "已有凭据库，禁止覆盖；请在空数据目录恢复")
            password = p.password.get_secret_value()
            if p.action == "create":
                if len(password) < 12:
                    raise AppError(
                        422, "VAULT_WEAK_PASSWORD", "主密码至少 12 位，建议使用随机长密码"
                    )
                key = rsa.generate_private_key(public_exponent=65537, key_size=3072)
                salt = os.urandom(16)
                value: Envelope = {
                    "version": 1,
                    "salt": encode(salt),
                    "public": encode(
                        key.public_key().public_bytes(
                            serialization.Encoding.DER,
                            serialization.PublicFormat.SubjectPublicKeyInfo,
                        )
                    ),
                    "private": seal(
                        derive(password, salt),
                        key.private_bytes(
                            serialization.Encoding.DER,
                            serialization.PrivateFormat.PKCS8,
                            serialization.NoEncryption(),
                        ),
                    ),
                    "records": [],
                }
            else:
                try:
                    value = ENVELOPE.validate_json(decode(p.bundle))
                    if value["version"] != 1 or len(decode(value["salt"])) != 16:
                        raise ValueError("format")
                    key = self._private(value, password)
                    ids = set()
                    for restored_item in value["records"]:
                        record = self._read(key, restored_item)
                        if record.id != restored_item["id"] or record.id in ids:
                            raise ValueError("record identity")
                        if "metadata" in restored_item:
                            metadata = self._metadata(key, restored_item)
                            if metadata.model_dump(
                                exclude={"content", "expired"}
                            ) != record.model_dump(exclude={"content", "expired"}):
                                raise ValueError("record metadata mismatch")
                        ids.add(record.id)
                except (ValueError, KeyError, TypeError, InvalidTag) as exc:
                    raise AppError(422, "VAULT_FORMAT", "迁移文件损坏或格式无效") from exc
            self._save(value)
            return VaultResult(message="凭据库已创建，请解锁")
        if not self.path.exists():
            raise AppError(409, "VAULT_MISSING", "请先创建或恢复凭据库")
        value = self._load()
        if p.action == "unlock":
            key = self._private(value, p.password.get_secret_value())
            now = time.monotonic()
            self.sessions = {k: v for k, v in self.sessions.items() if v[1] > now}
            if len(self.sessions) >= 32:
                raise AppError(429, "VAULT_SESSIONS", "解锁会话过多，请锁定旧会话")
            token = secrets.token_urlsafe(32)
            self.sessions[token] = (actor.get(), now + 900, key)
            expiry = threading.Timer(900, self._expire, args=(token,))
            expiry.daemon = True
            expiry.start()
            return VaultResult(token=token, message="已解锁，15 分钟后自动过期")
        if p.action == "add":
            if p.record is None:
                raise AppError(422, "VAULT_RECORD", "请提供凭据")
            entered_at = datetime.now(UTC)
            record = p.record.model_copy(
                update={
                    "id": str(uuid4()),
                    "created_at": entered_at,
                    "updated_at": entered_at,
                    "expired": False,
                }
            )
            if record.kind != "text":
                try:
                    decode(record.content)
                except ValueError as exc:
                    raise AppError(422, "VAULT_CONTENT", "文件内容必须使用 Base64") from exc
            value["records"].append(self._encrypt(value, record))
            self._save(value)
            return VaultResult(record_id=record.id, message="已加密入库")
        key = self._session(p.token)
        if p.action == "lock":
            self._expire(p.token)
            return VaultResult(message="已锁定")
        if p.action == "export":
            return VaultResult(bundle=encode(json.dumps(value).encode("utf-8")))
        if p.action == "list":
            return self._list(value, key, p)
        item = next((r for r in value["records"] if r["id"] == p.record_id), None)
        if item is None:
            raise AppError(404, "VAULT_NOT_FOUND", "找不到该凭据")
        record = self._read(key, item)
        if p.action == "read":
            return VaultResult(items=[record])
        if p.action == "update":
            if p.record is None:
                raise AppError(422, "VAULT_RECORD", "请提供更新内容")
            updated = p.record.model_copy(
                update={
                    "id": record.id,
                    "created_at": record.created_at,
                    "updated_at": datetime.now(UTC),
                }
            )
            if p.preserve_content:
                updated = updated.model_copy(
                    update={
                        "content": record.content,
                        "kind": record.kind,
                        "filename": record.filename,
                    }
                )
            if updated.kind != "text":
                try:
                    decode(updated.content)
                except ValueError as exc:
                    raise AppError(422, "VAULT_CONTENT", "文件内容必须使用 Base64") from exc
            value["records"] = [
                self._encrypt(value, updated) if r["id"] == record.id else r
                for r in value["records"]
            ]
        elif p.action == "delete":
            value["records"] = [r for r in value["records"] if r["id"] != record.id]
        self._save(value)
        return VaultResult(message="操作完成")
