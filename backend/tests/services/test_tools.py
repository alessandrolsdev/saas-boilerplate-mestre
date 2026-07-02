import pytest

from app.crud import crud_ai_chat
from app.services.ai.tools import AI_TOOLS, ToolExecutionError, create_lead, request_human_support, schedule_demo


def test_ai_tools_use_gemini_function_declarations():
    assert {tool["name"] for tool in AI_TOOLS} == {
        "create_lead",
        "request_human_support",
        "schedule_demo",
    }
    assert all(tool["type"] == "function" for tool in AI_TOOLS)
    assert all("parameters" in tool for tool in AI_TOOLS)
    assert all("input_schema" not in tool for tool in AI_TOOLS)


@pytest.fixture()
def conversation(db_session):
    organization = crud_ai_chat.get_organization_by_slug(db_session, "beautyflow")
    conversation = crud_ai_chat.create_conversation(db_session, organization.id, visitor_id="visitor-test")
    return organization, conversation


def test_create_lead_requires_explicit_consent(db_session, conversation):
    organization, chat = conversation

    with pytest.raises(ToolExecutionError):
        create_lead(db_session, organization, chat, {"name": "Ana", "consent": False})


def test_create_lead_persists_when_consent_is_explicit(db_session, conversation):
    organization, chat = conversation

    result = create_lead(
        db_session,
        organization,
        chat,
        {
            "name": "Ana Silva",
            "email": "ana@example.com",
            "interest": "Plano Growth",
            "consent": True,
        },
    )

    assert result["status"] == "created"
    leads = crud_ai_chat.list_leads(db_session, organization.id)
    assert len(leads) == 1
    assert leads[0].email == "ana@example.com"


def test_request_human_support_creates_handoff(db_session, conversation):
    organization, chat = conversation

    result = request_human_support(
        db_session,
        organization,
        chat,
        {"reason": "Preciso falar sobre implantação", "preferred_contact": "email"},
    )

    assert result["status"] == "created"
    assert len(crud_ai_chat.list_handoff_requests(db_session, organization.id)) == 1


def test_schedule_demo_registers_request_without_confirmation(db_session, conversation):
    organization, chat = conversation

    result = schedule_demo(
        db_session,
        organization,
        chat,
        {"name": "Ana Silva", "preferred_date": "sexta-feira", "notes": "Manhã"},
    )

    assert result["status"] == "requested"
    assert "não está confirmado" in result["message"]
    assert len(crud_ai_chat.list_demo_requests(db_session, organization.id)) == 1
