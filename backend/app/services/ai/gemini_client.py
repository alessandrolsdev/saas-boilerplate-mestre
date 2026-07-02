"""Provider Gemini usando o SDK oficial google-genai e Interactions API."""

from __future__ import annotations

import asyncio
import json
import logging
from collections.abc import AsyncIterator, Iterable
from typing import Any, Optional

from google import genai

from app.core.config import settings
from app.services.ai.provider import (
    AIFunctionResult,
    AIConfigurationError,
    AIInteractionResult,
    AIProviderRateLimitError,
    AIProviderResponseError,
    AIProviderUnavailableError,
    AIToolCall,
)

logger = logging.getLogger(__name__)


class GeminiAIProvider:
    def __init__(
        self,
        api_key: Optional[str] = None,
        model: Optional[str] = None,
        fallback_model: Optional[str] = None,
        client: Any | None = None,
    ) -> None:
        self.api_key = api_key if api_key is not None else settings.GEMINI_API_KEY
        self.model = model or settings.GEMINI_MODEL
        self.fallback_model = fallback_model or settings.GEMINI_FALLBACK_MODEL
        self._client = client

    def is_configured(self) -> bool:
        return settings.AI_PROVIDER.lower() == "gemini" and bool(self.api_key)

    async def generate_with_tools(
        self,
        system_prompt: str,
        message: str,
        tools: list[dict[str, Any]],
    ) -> AIInteractionResult:
        events, model = await self._collect_events_with_fallback(
            system_prompt=system_prompt,
            input_payload=message,
            tools=tools,
        )
        return self._parse_interaction(events, model)

    async def stream_text(
        self,
        system_prompt: str,
        message: str,
        previous_interaction_id: str | None = None,
        function_results: list[AIFunctionResult] | None = None,
    ) -> AsyncIterator[str]:
        input_payload: str | list[dict[str, Any]]
        if function_results:
            input_payload = [self._function_result_payload(result) for result in function_results]
        else:
            input_payload = message

        yielded_text = False
        try:
            async for text in self._stream_text_for_model(
                self.model,
                system_prompt=system_prompt,
                input_payload=input_payload,
                previous_interaction_id=previous_interaction_id,
            ):
                yielded_text = True
                yield text
        except (AIProviderRateLimitError, AIProviderUnavailableError) as exc:
            if yielded_text or not self._can_fallback():
                raise
            logger.info("Tentando fallback do Gemini após falha recuperável: %s", exc.__class__.__name__)
            async for text in self._stream_text_for_model(
                self.fallback_model,
                system_prompt=system_prompt,
                input_payload=input_payload,
                previous_interaction_id=previous_interaction_id,
            ):
                yield text

    def _ensure_client(self) -> Any:
        if settings.AI_PROVIDER.lower() != "gemini":
            raise AIConfigurationError("AI_PROVIDER precisa estar configurado como gemini.")
        if not self.api_key:
            raise AIConfigurationError("GEMINI_API_KEY precisa estar configurada.")
        if self._client is None:
            self._client = genai.Client(api_key=self.api_key)
        return self._client

    async def _collect_events_with_fallback(
        self,
        *,
        system_prompt: str,
        input_payload: str | list[dict[str, Any]],
        tools: list[dict[str, Any]] | None = None,
        previous_interaction_id: str | None = None,
    ) -> tuple[list[Any], str]:
        try:
            events = [
                event
                async for event in self._iter_events_for_model(
                    self.model,
                    system_prompt=system_prompt,
                    input_payload=input_payload,
                    tools=tools,
                    previous_interaction_id=previous_interaction_id,
                )
            ]
            return events, self.model
        except (AIProviderRateLimitError, AIProviderUnavailableError) as exc:
            if not self._can_fallback():
                raise
            logger.info("Tentando fallback do Gemini após falha recuperável: %s", exc.__class__.__name__)
            events = [
                event
                async for event in self._iter_events_for_model(
                    self.fallback_model,
                    system_prompt=system_prompt,
                    input_payload=input_payload,
                    tools=tools,
                    previous_interaction_id=previous_interaction_id,
                )
            ]
            return events, self.fallback_model

    async def _stream_text_for_model(
        self,
        model: str,
        *,
        system_prompt: str,
        input_payload: str | list[dict[str, Any]],
        previous_interaction_id: str | None = None,
    ) -> AsyncIterator[str]:
        completed_text = ""
        yielded_parts = False
        async for event in self._iter_events_for_model(
            model,
            system_prompt=system_prompt,
            input_payload=input_payload,
            previous_interaction_id=previous_interaction_id,
        ):
            text = self._extract_text_delta(event)
            if text:
                yielded_parts = True
                yield text
            completed_text = self._extract_completed_text(event) or completed_text
        if completed_text and not yielded_parts:
            yield completed_text

    async def _iter_events_for_model(
        self,
        model: str,
        *,
        system_prompt: str,
        input_payload: str | list[dict[str, Any]],
        tools: list[dict[str, Any]] | None = None,
        previous_interaction_id: str | None = None,
    ) -> AsyncIterator[Any]:
        client = self._ensure_client()
        body: dict[str, Any] = {
            "model": model,
            "input": input_payload,
            "stream": True,
            "system_instruction": system_prompt,
            "generation_config": {"temperature": 0.2},
        }
        if tools:
            body["tools"] = tools
        if previous_interaction_id:
            body["previous_interaction_id"] = previous_interaction_id

        try:
            async_create = getattr(getattr(client, "aio", None), "interactions", None)
            if async_create is not None and hasattr(async_create, "create"):
                stream = await async_create.create(**body, timeout=30.0)
                async for event in stream:
                    self._raise_for_error_event(event)
                    yield event
                return

            events = await asyncio.to_thread(self._collect_sync_events, client, body)
            for event in events:
                self._raise_for_error_event(event)
                yield event
        except (AIProviderRateLimitError, AIProviderUnavailableError, AIProviderResponseError):
            raise
        except Exception as exc:
            raise self._translate_exception(exc) from exc

    def _collect_sync_events(self, client: Any, body: dict[str, Any]) -> list[Any]:
        stream = client.interactions.create(**body, timeout=30.0)
        return list(stream)

    def _parse_interaction(self, events: Iterable[Any], model: str) -> AIInteractionResult:
        text_parts: list[str] = []
        completed_text = ""
        tool_calls_by_index: dict[int, dict[str, Any]] = {}
        interaction_id: str | None = None

        for event in events:
            event_type = self._value(event, "event_type")
            if event_type in {"interaction.created", "interaction.completed"}:
                interaction = self._value(event, "interaction")
                interaction_id = self._value(interaction, "id") or interaction_id
                completed_text = self._extract_completed_text(event) or completed_text
                self._add_completed_tool_calls(interaction, tool_calls_by_index)
            elif event_type == "step.start":
                index = int(self._value(event, "index") or 0)
                step = self._value(event, "step")
                if self._value(step, "type") == "function_call":
                    tool_calls_by_index[index] = {
                        "id": self._value(step, "id") or f"call_{index}",
                        "name": self._value(step, "name") or "",
                        "arguments": self._value(step, "arguments") or {},
                        "arguments_delta": "",
                    }
            elif event_type == "step.delta":
                text = self._extract_text_delta(event)
                if text:
                    text_parts.append(text)
                delta = self._value(event, "delta")
                if self._value(delta, "type") == "arguments_delta":
                    index = int(self._value(event, "index") or 0)
                    pending = tool_calls_by_index.setdefault(
                        index,
                        {"id": f"call_{index}", "name": "", "arguments": {}, "arguments_delta": ""},
                    )
                    pending["arguments_delta"] += self._value(delta, "arguments") or ""

        tool_calls = []
        for tool_payload in tool_calls_by_index.values():
            arguments = tool_payload.get("arguments") or {}
            arguments_delta = tool_payload.get("arguments_delta")
            if arguments_delta:
                try:
                    arguments = json.loads(arguments_delta)
                except json.JSONDecodeError:
                    logger.warning("Gemini retornou arguments_delta inválido para ferramenta")
            name = str(tool_payload.get("name") or "").strip()
            if name:
                tool_calls.append(
                    AIToolCall(
                        id=str(tool_payload.get("id") or name),
                        name=name,
                        arguments=arguments if isinstance(arguments, dict) else {},
                    )
                )

        return AIInteractionResult(
            text=("".join(text_parts) or completed_text).strip(),
            tool_calls=tool_calls,
            interaction_id=interaction_id,
            model=model,
        )

    def _add_completed_tool_calls(self, interaction: Any, tool_calls_by_index: dict[int, dict[str, Any]]) -> None:
        steps = self._value(interaction, "steps") or []
        for index, step in enumerate(steps):
            if self._value(step, "type") != "function_call":
                continue
            tool_calls_by_index.setdefault(
                index,
                {
                    "id": self._value(step, "id") or f"call_{index}",
                    "name": self._value(step, "name") or "",
                    "arguments": self._value(step, "arguments") or {},
                    "arguments_delta": "",
                },
            )

    def _extract_text_delta(self, event: Any) -> str:
        if self._value(event, "event_type") != "step.delta":
            return ""
        delta = self._value(event, "delta")
        if self._value(delta, "type") == "text":
            return self._value(delta, "text") or ""
        return ""

    def _extract_completed_text(self, event: Any) -> str:
        if self._value(event, "event_type") != "interaction.completed":
            return ""
        interaction = self._value(event, "interaction")
        output_text = self._value(interaction, "output_text")
        return output_text or ""

    def _function_result_payload(self, result: AIFunctionResult) -> dict[str, Any]:
        return {
            "type": "function_result",
            "name": result.name,
            "call_id": result.call_id,
            "result": {
                "content": [
                    {
                        "type": "text",
                        "text": json.dumps(result.result, ensure_ascii=False),
                    }
                ]
            },
        }

    def _raise_for_error_event(self, event: Any) -> None:
        if self._value(event, "event_type") != "error":
            return
        error = self._value(event, "error")
        code = str(self._value(error, "code") or "").lower()
        message = str(self._value(error, "message") or "")
        lowered = message.lower()
        if "quota" in lowered or "rate" in lowered or "resource_exhausted" in code or code == "429":
            raise AIProviderRateLimitError("Limite de uso do Gemini atingido.")
        if "unavailable" in lowered or "temporarily" in lowered or code in {"503", "504"}:
            raise AIProviderUnavailableError("Modelo Gemini indisponível.")
        raise AIProviderResponseError("Gemini retornou erro ao processar a interação.")

    def _translate_exception(self, exc: Exception) -> Exception:
        status_code = getattr(exc, "status_code", None) or getattr(exc, "code", None)
        message = str(exc).lower()
        if status_code == 429 or "resource_exhausted" in message or "quota" in message or "rate limit" in message:
            return AIProviderRateLimitError("Limite de uso do Gemini atingido.")
        if status_code in {503, 504} or "unavailable" in message or "timeout" in message:
            return AIProviderUnavailableError("Modelo Gemini indisponível.")
        if status_code in {401, 403} or "api key" in message or "unauthorized" in message:
            return AIProviderResponseError("Credencial do Gemini inválida ou não autorizada.")
        return AIProviderResponseError("Gemini retornou erro ao processar a interação.")

    def _can_fallback(self) -> bool:
        return bool(self.fallback_model and self.fallback_model != self.model)

    def _value(self, item: Any, key: str) -> Any:
        if item is None:
            return None
        if isinstance(item, dict):
            return item.get(key)
        return getattr(item, key, None)
