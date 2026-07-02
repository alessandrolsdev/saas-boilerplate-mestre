"""Cliente isolado para integração com Claude via SDK oficial."""

from __future__ import annotations

from collections.abc import AsyncIterator
from typing import Any, Optional

from anthropic import APIConnectionError, APIStatusError, APITimeoutError, AsyncAnthropic

from app.core.config import settings


class ClaudeConfigurationError(RuntimeError):
    """Claude não está configurado para execução real."""


class ClaudeClient:
    def __init__(self, api_key: Optional[str] = None, model: Optional[str] = None) -> None:
        self.api_key = api_key if api_key is not None else settings.ANTHROPIC_API_KEY
        self.model = model if model is not None else settings.CLAUDE_MODEL
        self._client: Optional[AsyncAnthropic] = None

    def _ensure_client(self) -> AsyncAnthropic:
        if not self.api_key or not self.model:
            raise ClaudeConfigurationError("ANTHROPIC_API_KEY e CLAUDE_MODEL precisam estar configurados.")
        if self._client is None:
            self._client = AsyncAnthropic(api_key=self.api_key, timeout=20.0)
        return self._client

    async def create_message(
        self,
        system_prompt: str,
        messages: list[dict[str, Any]],
        tools: Optional[list[dict[str, Any]]] = None,
    ):
        client = self._ensure_client()
        try:
            return await client.messages.create(
                model=self.model,
                max_tokens=900,
                temperature=0.2,
                system=system_prompt,
                messages=messages,
                tools=tools or [],
            )
        except (APIConnectionError, APITimeoutError) as exc:
            raise RuntimeError("Serviço de IA indisponível no momento.") from exc
        except APIStatusError as exc:
            raise RuntimeError("Serviço de IA retornou erro ao processar a mensagem.") from exc

    async def stream_message(
        self,
        system_prompt: str,
        messages: list[dict[str, Any]],
    ) -> AsyncIterator[str]:
        client = self._ensure_client()
        try:
            async with client.messages.stream(
                model=self.model,
                max_tokens=900,
                temperature=0.2,
                system=system_prompt,
                messages=messages,
            ) as stream:
                async for text in stream.text_stream:
                    yield text
        except (APIConnectionError, APITimeoutError) as exc:
            raise RuntimeError("Serviço de IA indisponível no momento.") from exc
        except APIStatusError as exc:
            raise RuntimeError("Serviço de IA retornou erro ao processar a mensagem.") from exc
