import logging
from types import SimpleNamespace
from unittest.mock import Mock

import anyio
import pytest
from mtools.contracts.media_tasks import SubtitleSpeech
from mtools.platform.execution import ToolRuntime
from mtools.platform.registry import OperationHandler
from pydantic import BaseModel


class Result(BaseModel):
    pass


@pytest.mark.parametrize("use_text", [True, False])
def test_subtitle_text_approval(use_text: bool) -> None:
    async def run() -> None:
        metadata = SimpleNamespace(
            operation_id="synthesize",
            effects="external",
            ai_authorization="prompt",
            max_input_bytes=400000,
            timeout_seconds=30,
        )
        registry = Mock()
        registry.tools = {
            "subtitle-speaker": SimpleNamespace(manifest=SimpleNamespace(operations=[metadata]))
        }
        registry.require.return_value = OperationHandler(
            SubtitleSpeech, Result, lambda parameters: Result()
        )
        runtime = ToolRuntime(registry, logging.getLogger(__name__))
        arguments = (
            {"subtitle_text": "1\n00:00:00,000 --> 00:00:01,000\n你好\n"}
            if use_text
            else {"artifact_id": "a" * 32}
        )
        await runtime.execute("subtitle-speaker", "synthesize", arguments, "ai", "test")

    anyio.run(run)
