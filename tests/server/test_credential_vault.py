import base64
import json
from pathlib import Path
from typing import cast
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient
from httpx import Response
from mtools.bootstrap.app import create_app
from mtools.bootstrap.config import Settings
from mtools.contracts.models import AppError
from mtools.platform.invocation import actor
from mtools.tools.tool_credential_vault.schemas import VaultParameters, VaultResult
from mtools.tools.tool_credential_vault.service import VaultService

PASSWORD = "fixture-long-password-安全"


def invoke(service: VaultService, action: str, **kwargs: object) -> VaultResult:
    return service.execute(VaultParameters.model_validate({"action": action, **kwargs}))


@pytest.fixture
def vault(tmp_path: Path) -> VaultService:
    service = VaultService(tmp_path)
    invoke(service, "create", password=PASSWORD)
    return service


def test_encryption_write_only_and_portability(vault: VaultService, tmp_path: Path) -> None:
    result = invoke(
        vault,
        "add",
        record={
            "title": "测试账号",
            "description": "邮箱用户名",
            "content": "very-secret-value",
            "expires_at": "2020-01-01T00:00:00Z",
        },
    )
    raw = vault.path.read_text("utf-8")
    assert "测试账号" not in raw and "very-secret-value" not in raw
    assert PASSWORD not in raw and "邮箱用户名" not in raw
    for action in ("list", "read", "export", "delete", "update"):
        with pytest.raises(AppError, match="请先输入主密码"):
            invoke(vault, action, record_id=result.record_id)
    token = invoke(vault, "unlock", password=PASSWORD).token
    listed = invoke(vault, "list", token=token).items[0]
    assert listed.expired and listed.content == ""
    assert listed.created_at == listed.updated_at
    assert (
        invoke(vault, "read", token=token, record_id=result.record_id).items[0].content
        == "very-secret-value"
    )
    bundle = invoke(vault, "export", token=token).bundle
    other = VaultService(tmp_path / "other-device")
    invoke(other, "restore", password=PASSWORD, bundle=bundle)
    other_token = invoke(other, "unlock", password=PASSWORD).token
    assert (
        invoke(other, "read", token=other_token, record_id=result.record_id).items[0].title
        == "测试账号"
    )
    with pytest.raises(AppError):
        invoke(other, "restore", password=PASSWORD, bundle=bundle)
    invoke(vault, "lock", token=token)
    with pytest.raises(AppError):
        invoke(vault, "list", token=token)


def test_password_throttle_actor_and_expiry(vault: VaultService) -> None:
    with pytest.raises(AppError) as error:
        invoke(vault, "unlock", password="wrong-password")
    assert error.value.code == "VAULT_PASSWORD"
    with pytest.raises(AppError) as error:
        invoke(vault, "unlock", password=PASSWORD)
    assert error.value.code == "VAULT_RETRY"
    vault.retry_at = 0
    token = invoke(vault, "unlock", password=PASSWORD).token
    context = actor.set("ai:local")
    try:
        with pytest.raises(AppError):
            invoke(vault, "list", token=token)
        ai_token = invoke(vault, "unlock", password=PASSWORD).token
        assert invoke(vault, "list", token=ai_token).items == []
    finally:
        actor.reset(context)
    with patch("mtools.tools.tool_credential_vault.service.time.monotonic", return_value=10**12):
        with pytest.raises(AppError):
            invoke(vault, "list", token=token)


@pytest.mark.parametrize("kind", ["file", "image"])
def test_binary_update_delete(vault: VaultService, kind: str) -> None:
    binary = base64.b64encode(bytes(range(256))).decode()
    record = {"title": "附件", "kind": kind, "content": binary, "filename": "中文附件.bin"}
    record_id = invoke(vault, "add", record=record).record_id
    token = invoke(vault, "unlock", password=PASSWORD).token
    before = invoke(vault, "read", token=token, record_id=record_id).items[0]
    invoke(vault, "update", token=token, record_id=record_id, record={**record, "title": "更新"})
    after = invoke(vault, "read", token=token, record_id=record_id).items[0]
    assert after.content == binary and after.created_at == before.created_at
    assert after.updated_at is not None and before.updated_at is not None
    assert after.updated_at > before.updated_at
    invoke(vault, "delete", token=token, record_id=record_id)
    assert invoke(vault, "list", token=token).items == []
    with pytest.raises(AppError):
        invoke(vault, "add", record={**record, "content": "not base64"})


def test_tamper_and_atomic_failure(vault: VaultService, tmp_path: Path) -> None:
    invoke(vault, "add", record={"title": "test", "content": "secret"})
    token = invoke(vault, "unlock", password=PASSWORD).token
    value = json.loads(vault.path.read_text("utf-8"))
    raw = bytearray(base64.b64decode(value["records"][0]["data"]))
    raw[-1] ^= 1
    value["records"][0]["data"] = base64.b64encode(raw).decode()
    corrupted = base64.b64encode(json.dumps(value).encode()).decode()
    other = VaultService(tmp_path / "corrupted")
    with pytest.raises(AppError):
        invoke(other, "restore", password=PASSWORD, bundle=corrupted)
    assert not other.path.exists()
    pristine = vault.path.read_bytes()
    with patch(
        "mtools.tools.tool_credential_vault.service.os.replace", side_effect=OSError("fixture")
    ):
        with pytest.raises(OSError):
            invoke(vault, "add", record={"title": "another"})
    assert vault.path.read_bytes() == pristine
    assert not vault.path.with_suffix(".tmp").exists()
    assert len(invoke(vault, "list", token=token).items) == 1


def test_http_and_mcp_use_same_password(tmp_path: Path) -> None:
    import anyio
    from mtools.adapters.mcp_server import McpGateway

    app = create_app(Settings(data_dir=tmp_path))
    with TestClient(app, base_url="http://localhost") as client:
        session = client.post("/api/v1/session", headers={"Origin": "http://localhost:8000"})
        assert session.status_code == 200
        headers = {"X-CSRF-Token": session.json()["csrf_token"], "Origin": "http://localhost:8000"}

        def call(action: str, **kwargs: object) -> Response:
            return cast(
                Response,
                client.post(
                    "/api/v1/tools/credential-vault/operations/manage/execute",
                    headers=headers,
                    json={"parameters": {"action": action, **kwargs}},
                ),
            )

        assert call("create", password=PASSWORD).status_code == 200
        assert (
            call("add", record={"title": "HTTP", "content": "fixture-secret" * 150000}).status_code
            == 200
        )
        assert call("list").status_code == 401
        token = call("unlock", password=PASSWORD).json()["token"]
        assert call("list", token=token).json()["items"][0]["title"] == "HTTP"
        gateway = McpGateway(app.state.runtime)
        name = next(
            name for name, route in gateway.routes.items() if route[0] == "credential-vault"
        )

        async def check() -> None:
            denied = await gateway.call(name, {"action": "list", "token": token})
            assert denied.isError
            unlocked = await gateway.call(name, {"action": "unlock", "password": PASSWORD})
            assert not unlocked.isError
            assert unlocked.structuredContent is not None
            result = await gateway.call(
                name, {"action": "list", "token": unlocked.structuredContent["token"]}
            )
            assert result.structuredContent is not None
            assert not result.isError and result.structuredContent["items"][0]["title"] == "HTTP"

        anyio.run(check)


def test_concurrent_instances_do_not_lose_imports(vault: VaultService) -> None:
    from concurrent.futures import ThreadPoolExecutor

    second = VaultService(vault.path.parent.parent)
    with ThreadPoolExecutor(max_workers=2) as pool:
        jobs = [
            pool.submit(invoke, vault if i % 2 else second, "add", record={"title": str(i)})
            for i in range(12)
        ]
        for job in jobs:
            job.result()
    token = invoke(vault, "unlock", password=PASSWORD).token
    assert len(invoke(vault, "list", token=token).items) == 12


def test_real_stdio_mcp_client(tmp_path: Path) -> None:
    import asyncio
    import os
    import sys

    from mcp import ClientSession, StdioServerParameters
    from mcp.client.stdio import stdio_client

    async def check() -> None:
        params = StdioServerParameters(
            command=sys.executable,
            args=["-m", "mtools", "mcp"],
            env={**os.environ, "MTOOLS_DATA_DIR": str(tmp_path), "PYTHONUTF8": "1"},
        )
        async with stdio_client(params) as (reader, writer):
            async with ClientSession(reader, writer) as client:
                await client.initialize()
                tools = (await client.list_tools()).tools
                name = next(t.name for t in tools if "credential_vault" in t.name)
                result = await client.call_tool(name, {"action": "create", "password": PASSWORD})
                assert not result.isError
                added = await client.call_tool(
                    name,
                    {"action": "add", "record": {"title": "stdio", "content": "secret" * 400000}},
                )
                assert not added.isError
                denied = await client.call_tool(name, {"action": "list"})
                assert denied.isError
                unlocked = await client.call_tool(name, {"action": "unlock", "password": PASSWORD})
                assert unlocked.structuredContent is not None
                result = await client.call_tool(
                    name,
                    {
                        "action": "list",
                        "token": unlocked.structuredContent["token"],
                        "query": "STDIO",
                    },
                )
                assert not result.isError and result.structuredContent is not None
                assert result.structuredContent["items"][0]["title"] == "stdio"

    asyncio.run(check())


def test_no_attachment_or_database_quota(vault: VaultService, tmp_path: Path) -> None:
    from uuid import uuid4

    from mtools.tools.tool_credential_vault.schemas import Credential

    binary = bytes(range(256)) * 8192
    record_id = invoke(
        vault,
        "add",
        record={
            "title": "大附件",
            "kind": "file",
            "filename": "large.bin",
            "content": base64.b64encode(binary).decode(),
        },
    ).record_id
    token = invoke(vault, "unlock", password=PASSWORD).token
    result = invoke(vault, "read", token=token, record_id=record_id)
    assert base64.b64decode(result.items[0].content) == binary
    bundle = invoke(vault, "export", token=token).bundle
    other = VaultService(tmp_path / "large-restore")
    invoke(other, "restore", password=PASSWORD, bundle=bundle)
    other_token = invoke(other, "unlock", password=PASSWORD).token
    assert (
        invoke(other, "read", token=other_token, record_id=record_id).items[0].content
        == result.items[0].content
    )
    value = vault._load()
    value["records"] += [
        vault._encrypt(value, Credential(id=str(uuid4()), title=str(i))) for i in range(500)
    ]
    vault._save(value)
    invoke(vault, "add", record={"title": "第502条"})
    assert len(invoke(vault, "list", token=token, offset=500).items) == 2


def test_search_metadata_only_and_incremental_invalidation(vault: VaultService) -> None:
    first = invoke(
        vault,
        "add",
        record={
            "title": "网易邮箱 ＡＢＣ",
            "description": "user@example.com",
            "content": "needle-secret",
        },
    )
    invoke(vault, "add", record={"title": "其他", "description": "普通账户", "content": "网易邮箱"})
    token = invoke(vault, "unlock", password=PASSWORD).token
    with patch.object(vault, "_read", wraps=vault._read) as read:
        result = invoke(vault, "list", token=token, query="abc")
        assert result.total == 1 and result.items[0].content == ""
        assert read.call_count == 0
    with patch.object(vault, "_metadata", wraps=vault._metadata) as metadata:
        for query in ["网易", "USER@EXAMPLE", "邮箱", "ＡＢＣ", "网"]:
            assert invoke(vault, "list", token=token, query=query).total == 1
        assert invoke(vault, "list", token=token, query="needle-secret").total == 0
        assert metadata.call_count == 0
    invoke(
        vault,
        "update",
        token=token,
        record_id=first.record_id,
        preserve_content=True,
        record={"title": "更新标题", "description": "new@example.com"},
    )
    assert invoke(vault, "list", token=token, query="user@example").total == 0
    assert invoke(vault, "list", token=token, query="NEW@EXAMPLE").total == 1
    assert (
        invoke(vault, "read", token=token, record_id=first.record_id).items[0].content
        == "needle-secret"
    )
    second = VaultService(vault.path.parent.parent)
    invoke(second, "add", record={"title": "外部进程导入", "description": "external"})
    assert invoke(vault, "list", token=token, query="外部进程").total == 1
    invoke(vault, "delete", token=token, record_id=first.record_id)
    assert invoke(vault, "list", token=token, query="更新标题").total == 0
    assert vault.index.entries
    invoke(vault, "lock", token=token)
    assert not vault.index.entries and not vault.index.postings
    with pytest.raises(AppError):
        invoke(vault, "list", query="外部进程")


def test_search_pagination_and_legacy_records(vault: VaultService) -> None:
    from uuid import uuid4

    from mtools.tools.tool_credential_vault.schemas import Credential

    value = vault._load()
    for i in range(61):
        item = vault._encrypt(
            value,
            Credential(id=str(uuid4()), title=f"邮箱{i}", description="match", content="secret"),
        )
        if i == 0:
            item.pop("metadata")
        value["records"].append(item)
    vault._save(value)
    token = invoke(vault, "unlock", password=PASSWORD).token
    with patch.object(vault, "_read", wraps=vault._read) as read:
        first = invoke(vault, "list", token=token, query="match")
        second = invoke(vault, "list", token=token, query="match", offset=50)
        assert first.total == 61 and len(first.items) == 50 and first.next_offset == 50
        assert len(second.items) == 11 and second.next_offset is None
        assert read.call_count == 1
    vault._expire(token)
    assert not vault.index.entries


def test_update_metadata_keeps_original_attachment(vault: VaultService) -> None:
    binary = base64.b64encode(b"fixture-attachment").decode()
    record_id = invoke(
        vault,
        "add",
        record={"title": "附件", "kind": "image", "filename": "fixture.png", "content": binary},
    ).record_id
    token = invoke(vault, "unlock", password=PASSWORD).token
    old = invoke(vault, "read", token=token, record_id=record_id).items[0]
    invoke(
        vault,
        "update",
        token=token,
        record_id=record_id,
        preserve_content=True,
        record={
            "title": "更新后的附件",
            "description": "updated",
            "content": "",
            "expires_at": "2035-01-01T00:00:00Z",
        },
    )
    updated = invoke(vault, "read", token=token, record_id=record_id).items[0]
    assert updated.id == old.id and updated.created_at == old.created_at
    assert (
        updated.content == binary and updated.kind == "image" and updated.filename == "fixture.png"
    )
    assert updated.expires_at is not None and updated.expires_at.year == 2035
    invoke(
        vault,
        "update",
        token=token,
        record_id=record_id,
        record={"title": "改为文本", "content": "new-secret"},
    )
    assert invoke(vault, "read", token=token, record_id=record_id).items[0].content == "new-secret"


def test_search_index_cannot_be_replaced_with_credential_body(
    vault: VaultService, tmp_path: Path
) -> None:
    invoke(vault, "add", record={"title": "test", "content": "secret"})
    value = vault._load()
    value["records"][0]["metadata"] = value["records"][0]["data"]
    bundle = base64.b64encode(json.dumps(value).encode()).decode()
    other = VaultService(tmp_path / "bad-metadata")
    with pytest.raises(AppError):
        invoke(other, "restore", password=PASSWORD, bundle=bundle)
    assert not other.path.exists()


def test_vault_storage_override_survives_restart(tmp_path: Path) -> None:
    from mtools.bootstrap.tools import assemble_tools
    from mtools.tools.tool_credential_vault.schemas import VaultResult

    original_dir = tmp_path / "original-user-data"
    first = VaultService(original_dir)
    invoke(first, "create", password=PASSWORD)
    record_id = invoke(
        first, "add", record={"title": "existing", "content": "fixture-secret"}
    ).record_id
    pristine = first.path.read_bytes()
    empty_settings = Settings(data_dir=tmp_path / "other-media-workspace")
    empty = assemble_tools(empty_settings).require("credential-vault", "manage")
    assert not cast(VaultResult, empty(VaultParameters(action="status"))).initialized
    settings = Settings(
        data_dir=tmp_path / "other-media-workspace", credential_vault_data_dir=original_dir
    )
    restarted = assemble_tools(settings).require("credential-vault", "manage")
    assert cast(VaultResult, restarted(VaultParameters(action="status"))).initialized
    with pytest.raises(AppError):
        restarted(VaultParameters(action="list"))
    token = cast(
        VaultResult,
        restarted(VaultParameters.model_validate({"action": "unlock", "password": PASSWORD})),
    ).token
    result = cast(VaultResult, restarted(VaultParameters(action="list", token=token)))
    assert result.total == 1 and result.items[0].id == record_id
    assert first.path.read_bytes() == pristine
