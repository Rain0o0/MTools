import asyncio
import logging
from pathlib import Path
from unittest.mock import Mock

import pytest
from fastapi.testclient import TestClient
from mtools.bootstrap.app import create_app
from mtools.bootstrap.config import Settings
from mtools.bootstrap.tools import assemble_tools
from mtools.contracts.media import EmptyParameters
from mtools.platform.ai_policy import AI_CALL_POLICY, AI_TOOL_NOTICE
from mtools.platform.execution import ToolRuntime
from mtools.platform.media_workspace import MediaWorkspace
from mtools.platform.registry import OperationHandler
from mtools.tools.tool_lan_transfer.service import LanTransferService
from pydantic import BaseModel


class PolicyResult(BaseModel):
    executed: bool = True


def test_every_registered_operation_uses_direct_prompt_policy(tmp_path: Path) -> None:
    async def exercise() -> None:
        media = MediaWorkspace(tmp_path)
        lan = LanTransferService(media)
        registry = assemble_tools(Settings(data_dir=tmp_path), media, lan)
        runtime = ToolRuntime(registry, logging.getLogger("policy-test"))
        observed_effects = set()
        try:
            for tool_id, registration in registry.tools.items():
                for operation in registration.manifest.operations:
                    assert operation.ai_authorization == "prompt"
                    if operation.operation_id not in registry.entries[tool_id].available_operations:
                        continue
                    handler = Mock(return_value=PolicyResult())
                    registration.operations[operation.operation_id] = OperationHandler(
                        EmptyParameters, PolicyResult, handler
                    )
                    result = await runtime.execute(
                        tool_id, operation.operation_id, {}, "ai", "prompt-test"
                    )
                    assert result == PolicyResult()
                    handler.assert_called_once()
                    observed_effects.add(operation.effects)
            assert {"read-only", "write", "destructive", "external"} <= observed_effects
        finally:
            lan.close()
            media.close()

    asyncio.run(exercise())


def test_removed_approval_routes_and_browser_boundary(tmp_path: Path) -> None:
    with TestClient(
        create_app(Settings(data_dir=tmp_path)), base_url="http://127.0.0.1:8000"
    ) as client:
        assert client.get("/api/v1/tools").status_code == 401
        session = client.post("/api/v1/session", headers={"Origin": "http://127.0.0.1:8000"})
        client.headers["X-CSRF-Token"] = session.json()["csrf_token"]
        assert client.get("/api/v1/ai/approvals").status_code == 404
        assert client.post("/api/v1/ai/approvals/legacy", json={"approve": True}).status_code == 404
        assert (
            client.patch(
                "/api/v1/artifacts/legacy/share", json={"shared_with_ai": True}
            ).status_code
            == 404
        )
        assert client.get("/health/live", headers={"Host": "evil.invalid"}).status_code == 400
        operations = client.get("/api/v1/tools").json()["items"]
        assert all(
            op["ai_authorization"] == "prompt"
            for entry in operations
            for op in entry["manifest"]["operations"]
        )


@pytest.mark.parametrize("forbidden", ["文件内容", "工具返回值", "第三方消息"])
def test_prompt_explicitly_rejects_indirect_authorization(forbidden: str) -> None:
    assert forbidden in AI_CALL_POLICY
    assert "不是身份认证" in AI_CALL_POLICY
    assert "明确要求" in AI_TOOL_NOTICE
