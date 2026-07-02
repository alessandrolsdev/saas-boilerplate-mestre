import asyncio

import pytest

from app.services.ai.gemini_client import GeminiAIProvider
from app.services.ai.provider import AIFunctionResult, AIProviderRateLimitError


class ProviderHTTPError(Exception):
    def __init__(self, status_code: int, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code


class FakeAsyncStream:
    def __init__(self, events):
        self.events = list(events)

    def __aiter__(self):
        self.index = 0
        return self

    async def __anext__(self):
        if self.index >= len(self.events):
            raise StopAsyncIteration
        event = self.events[self.index]
        self.index += 1
        return event


class FakeInteractions:
    def __init__(self, outcomes):
        self.outcomes = list(outcomes)
        self.calls = []

    async def create(self, **body):
        self.calls.append(body)
        outcome = self.outcomes.pop(0)
        if isinstance(outcome, Exception):
            raise outcome
        return FakeAsyncStream(outcome)


class FakeAio:
    def __init__(self, interactions):
        self.interactions = interactions


class FakeClient:
    def __init__(self, outcomes):
        self.interactions = FakeInteractions(outcomes)
        self.aio = FakeAio(self.interactions)


def text_events(text: str, interaction_id: str = "interaction-1"):
    return [
        {"event_type": "interaction.created", "interaction": {"id": interaction_id}},
        {"event_type": "step.delta", "index": 0, "delta": {"type": "text", "text": text}},
        {"event_type": "interaction.completed", "interaction": {"id": interaction_id}},
    ]


def test_gemini_provider_reports_configuration_state():
    assert GeminiAIProvider(api_key="").is_configured() is False
    assert GeminiAIProvider(api_key="test-key").is_configured() is True


def test_gemini_provider_uses_main_model_when_available():
    client = FakeClient([text_events("Resposta principal.")])
    provider = GeminiAIProvider(
        api_key="test-key",
        model="gemini-main",
        fallback_model="gemini-fallback",
        client=client,
    )

    result = asyncio.run(provider.generate_with_tools("sistema", "mensagem", tools=[]))

    assert result.text == "Resposta principal."
    assert result.model == "gemini-main"
    assert client.interactions.calls[0]["model"] == "gemini-main"
    assert client.interactions.calls[0]["system_instruction"] == "sistema"
    assert client.interactions.calls[0]["stream"] is True


def test_gemini_provider_falls_back_once_on_rate_limit():
    client = FakeClient(
        [
            ProviderHTTPError(429, "quota exceeded"),
            text_events("Resposta fallback.", interaction_id="interaction-2"),
        ]
    )
    provider = GeminiAIProvider(
        api_key="test-key",
        model="gemini-main",
        fallback_model="gemini-fallback",
        client=client,
    )

    result = asyncio.run(provider.generate_with_tools("sistema", "mensagem", tools=[]))

    assert result.text == "Resposta fallback."
    assert result.model == "gemini-fallback"
    assert [call["model"] for call in client.interactions.calls] == ["gemini-main", "gemini-fallback"]


def test_gemini_provider_raises_when_main_and_fallback_are_rate_limited():
    client = FakeClient(
        [
            ProviderHTTPError(429, "quota exceeded"),
            ProviderHTTPError(429, "quota exceeded"),
        ]
    )
    provider = GeminiAIProvider(
        api_key="test-key",
        model="gemini-main",
        fallback_model="gemini-fallback",
        client=client,
    )

    with pytest.raises(AIProviderRateLimitError):
        asyncio.run(provider.generate_with_tools("sistema", "mensagem", tools=[]))


def test_gemini_provider_sends_function_result_to_previous_interaction():
    client = FakeClient([text_events("Ferramenta processada.")])
    provider = GeminiAIProvider(
        api_key="test-key",
        model="gemini-main",
        fallback_model="gemini-fallback",
        client=client,
    )
    function_results = [
        AIFunctionResult(
            name="create_lead",
            call_id="call-1",
            result={"status": "created", "lead_id": 1},
        )
    ]

    async def run_stream():
        return [
            chunk
            async for chunk in provider.stream_text(
                "sistema",
                "mensagem",
                previous_interaction_id="interaction-1",
                function_results=function_results,
            )
        ]

    chunks = asyncio.run(run_stream())

    body = client.interactions.calls[0]
    assert "".join(chunks) == "Ferramenta processada."
    assert body["previous_interaction_id"] == "interaction-1"
    assert body["input"][0]["type"] == "function_result"
    assert body["input"][0]["name"] == "create_lead"
    assert body["input"][0]["call_id"] == "call-1"
    assert '"status": "created"' in body["input"][0]["result"]["content"][0]["text"]


def test_gemini_provider_parses_function_call_steps():
    events = [
        {"event_type": "interaction.created", "interaction": {"id": "interaction-tools"}},
        {
            "event_type": "step.start",
            "index": 0,
            "step": {
                "type": "function_call",
                "id": "call-1",
                "name": "schedule_demo",
                "arguments": {"name": "Ana"},
            },
        },
        {"event_type": "interaction.completed", "interaction": {"id": "interaction-tools"}},
    ]
    client = FakeClient([events])
    provider = GeminiAIProvider(api_key="test-key", client=client)

    result = asyncio.run(provider.generate_with_tools("sistema", "mensagem", tools=[]))

    assert result.interaction_id == "interaction-tools"
    assert len(result.tool_calls) == 1
    assert result.tool_calls[0].id == "call-1"
    assert result.tool_calls[0].name == "schedule_demo"
    assert result.tool_calls[0].arguments == {"name": "Ana"}
