import asyncio

from app.crud import crud_ai_chat
from app.schemas.ai_chat import ChatStreamRequest
from app.services.ai.orchestrator import ChatOrchestrator
from app.services.ai.provider import (
    AIInteractionResult,
    AIProviderRateLimitError,
    AI_RATE_LIMIT_MESSAGE,
    AIToolCall,
)


class FakeAIProvider:
    def __init__(
        self,
        *,
        configured=True,
        initial=None,
        stream_chunks=None,
        raise_rate_limit=False,
    ):
        self.configured = configured
        self.initial = initial or AIInteractionResult(text="Resposta normal do provider.")
        self.stream_chunks = stream_chunks or ["Ferramentas registradas."]
        self.raise_rate_limit = raise_rate_limit
        self.generate_calls = []
        self.stream_calls = []

    def is_configured(self):
        return self.configured

    async def generate_with_tools(self, system_prompt, message, tools):
        self.generate_calls.append({"system_prompt": system_prompt, "message": message, "tools": tools})
        if self.raise_rate_limit:
            raise AIProviderRateLimitError("quota")
        return self.initial

    async def stream_text(
        self,
        system_prompt,
        message,
        previous_interaction_id=None,
        function_results=None,
    ):
        self.stream_calls.append(
            {
                "system_prompt": system_prompt,
                "message": message,
                "previous_interaction_id": previous_interaction_id,
                "function_results": function_results or [],
            }
        )
        for chunk in self.stream_chunks:
            yield chunk


async def collect_events(orchestrator, payload):
    prepared = orchestrator.prepare(ChatStreamRequest(**payload))
    return [event async for event in orchestrator.stream(prepared)]


def test_orchestrator_uses_demo_mode_without_provider_key(db_session):
    provider = FakeAIProvider(configured=False)
    orchestrator = ChatOrchestrator(db_session, ai_provider=provider)

    events = asyncio.run(collect_events(
        orchestrator,
        {"organization_slug": "beautyflow", "message": "Quais planos a BeautyFlow oferece?"},
    ))

    assert provider.generate_calls == []
    assert events[0]["type"] == "meta"
    assert any(event["type"] == "text" for event in events)
    assert any("base demonstrativa" in event["data"]["content"] for event in events if event["type"] == "text")
    assert events[-1]["type"] == "done"


def test_orchestrator_streams_normal_provider_text_and_sse_contract(db_session):
    provider = FakeAIProvider(initial=AIInteractionResult(text="Plano Growth disponível."))
    orchestrator = ChatOrchestrator(db_session, ai_provider=provider)

    events = asyncio.run(collect_events(
        orchestrator,
        {"organization_slug": "beautyflow", "message": "Quais planos a BeautyFlow oferece?"},
    ))

    event_types = [event["type"] for event in events]
    assert event_types[0] == "meta"
    assert "text" in event_types
    assert "sources" in event_types
    assert event_types[-1] == "done"
    assert "actions" not in event_types
    assert provider.generate_calls[0]["tools"]


def test_orchestrator_sanitizes_provider_text_formatting(db_session):
    provider = FakeAIProvider(initial=AIInteractionResult(text='**Plano Growth** ("R$ 129/mês") disponível.'))
    orchestrator = ChatOrchestrator(db_session, ai_provider=provider)

    events = asyncio.run(collect_events(
        orchestrator,
        {"organization_slug": "beautyflow", "message": "Quais planos a BeautyFlow oferece?"},
    ))

    text = "".join(event["data"]["content"] for event in events if event["type"] == "text")

    assert text == "Plano Growth R$ 129/mês disponível."
    assert "*" not in text
    assert '"' not in text
    assert "(" not in text
    assert ")" not in text


def test_orchestrator_executes_all_tool_calls_and_returns_function_results(db_session):
    initial = AIInteractionResult(
        text="",
        interaction_id="interaction-tools",
        tool_calls=[
            AIToolCall(
                id="call-lead",
                name="create_lead",
                arguments={
                    "name": "Ana Silva",
                    "email": "ana@example.com",
                    "interest": "Plano Growth",
                    "consent": True,
                },
            ),
            AIToolCall(
                id="call-support",
                name="request_human_support",
                arguments={"reason": "Preciso falar sobre implantação", "preferred_contact": "email"},
            ),
            AIToolCall(
                id="call-demo",
                name="schedule_demo",
                arguments={"name": "Ana Silva", "preferred_date": "sexta-feira"},
            ),
        ],
    )
    provider = FakeAIProvider(initial=initial, stream_chunks=["Solicitações registradas."])
    orchestrator = ChatOrchestrator(db_session, ai_provider=provider)

    events = asyncio.run(collect_events(
        orchestrator,
        {"organization_slug": "beautyflow", "message": "Quero registrar lead, suporte e demonstração."},
    ))

    organization = crud_ai_chat.get_organization_by_slug(db_session, "beautyflow")
    action_event = next(event for event in events if event["type"] == "actions")
    stream_call = provider.stream_calls[0]

    assert [tool["name"] for tool in action_event["data"]["tools"]] == [
        "create_lead",
        "request_human_support",
        "schedule_demo",
    ]
    assert stream_call["previous_interaction_id"] == "interaction-tools"
    assert [result.name for result in stream_call["function_results"]] == [
        "create_lead",
        "request_human_support",
        "schedule_demo",
    ]
    assert len(crud_ai_chat.list_leads(db_session, organization.id)) == 1
    assert len(crud_ai_chat.list_handoff_requests(db_session, organization.id)) == 1
    assert len(crud_ai_chat.list_demo_requests(db_session, organization.id)) == 1


def test_orchestrator_returns_friendly_message_when_provider_is_rate_limited(db_session):
    provider = FakeAIProvider(raise_rate_limit=True)
    orchestrator = ChatOrchestrator(db_session, ai_provider=provider)

    events = asyncio.run(collect_events(
        orchestrator,
        {"organization_slug": "financeflow", "message": "Quais planos existem?"},
    ))

    text = "".join(event["data"]["content"] for event in events if event["type"] == "text")
    assert text == AI_RATE_LIMIT_MESSAGE
    assert events[-1]["type"] == "done"
