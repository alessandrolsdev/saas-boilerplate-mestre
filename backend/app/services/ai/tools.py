"""Ferramentas client-side que o provider de IA pode solicitar."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from sqlalchemy.orm import Session

from app.crud import crud_ai_chat
from app.models.ai_chat import Conversation, DemoRequest, HandoffRequest, Lead, Organization


class ToolExecutionError(ValueError):
    """Erro esperado de ferramenta com mensagem segura ao usuário."""


AI_TOOLS = [
    {
        "type": "function",
        "name": "create_lead",
        "description": "Cria um lead somente após consentimento explícito do visitante.",
        "parameters": {
            "type": "object",
            "properties": {
                "name": {"type": "string"},
                "email": {"type": "string"},
                "phone": {"type": "string"},
                "company": {"type": "string"},
                "interest": {"type": "string"},
                "consent": {"type": "boolean"},
            },
            "required": ["name", "consent"],
        },
    },
    {
        "type": "function",
        "name": "request_human_support",
        "description": "Registra uma solicitação de atendimento humano.",
        "parameters": {
            "type": "object",
            "properties": {
                "reason": {"type": "string"},
                "preferred_contact": {"type": "string"},
            },
            "required": ["reason"],
        },
    },
    {
        "type": "function",
        "name": "schedule_demo",
        "description": "Registra pedido de demonstração sem confirmar horário.",
        "parameters": {
            "type": "object",
            "properties": {
                "name": {"type": "string"},
                "email": {"type": "string"},
                "phone": {"type": "string"},
                "preferred_date": {"type": "string"},
                "notes": {"type": "string"},
            },
            "required": ["name"],
        },
    },
]


def create_lead(
    db: Session,
    organization: Organization,
    conversation: Conversation,
    payload: dict[str, Any],
) -> dict[str, Any]:
    if payload.get("consent") is not True:
        raise ToolExecutionError("Preciso do consentimento explícito antes de registrar seus dados.")
    name = str(payload.get("name", "")).strip()
    if not name:
        raise ToolExecutionError("Informe um nome para registrar o lead.")

    lead = Lead(
        organization_id=organization.id,
        conversation_id=conversation.id,
        name=name,
        email=(payload.get("email") or None),
        phone=(payload.get("phone") or None),
        company=(payload.get("company") or None),
        interest=(payload.get("interest") or None),
        consent_at=datetime.now(timezone.utc),
    )
    db.add(lead)
    db.commit()
    db.refresh(lead)
    crud_ai_chat.log_event(
        db,
        organization.id,
        "tool_create_lead",
        {"lead_id": lead.id, "conversation_id": conversation.id},
        conversation.id,
    )
    return {
        "status": "created",
        "lead_id": lead.id,
        "message": "Lead registrado com consentimento explícito.",
    }


def request_human_support(
    db: Session,
    organization: Organization,
    conversation: Conversation,
    payload: dict[str, Any],
) -> dict[str, Any]:
    reason = str(payload.get("reason", "")).strip()
    if not reason:
        raise ToolExecutionError("Informe o motivo para encaminhar ao atendimento humano.")

    handoff = HandoffRequest(
        organization_id=organization.id,
        conversation_id=conversation.id,
        reason=reason,
        preferred_contact=(payload.get("preferred_contact") or None),
    )
    db.add(handoff)
    db.commit()
    db.refresh(handoff)
    crud_ai_chat.log_event(
        db,
        organization.id,
        "tool_request_human_support",
        {"handoff_request_id": handoff.id, "conversation_id": conversation.id},
        conversation.id,
    )
    return {
        "status": "created",
        "handoff_request_id": handoff.id,
        "message": "Solicitação de atendimento humano registrada.",
    }


def schedule_demo(
    db: Session,
    organization: Organization,
    conversation: Conversation,
    payload: dict[str, Any],
) -> dict[str, Any]:
    name = str(payload.get("name", "")).strip()
    if not name:
        raise ToolExecutionError("Informe um nome para solicitar a demonstração.")

    demo_request = DemoRequest(
        organization_id=organization.id,
        conversation_id=conversation.id,
        name=name,
        email=(payload.get("email") or None),
        phone=(payload.get("phone") or None),
        preferred_date=(payload.get("preferred_date") or None),
        notes=(payload.get("notes") or None),
        status="requested",
    )
    db.add(demo_request)
    db.commit()
    db.refresh(demo_request)
    crud_ai_chat.log_event(
        db,
        organization.id,
        "tool_schedule_demo",
        {"demo_request_id": demo_request.id, "conversation_id": conversation.id},
        conversation.id,
    )
    return {
        "status": "requested",
        "demo_request_id": demo_request.id,
        "message": "Solicitação de demonstração registrada. O horário ainda não está confirmado.",
    }


TOOL_HANDLERS = {
    "create_lead": create_lead,
    "request_human_support": request_human_support,
    "schedule_demo": schedule_demo,
}


def execute_tool(
    db: Session,
    organization: Organization,
    conversation: Conversation,
    name: str,
    payload: dict[str, Any],
) -> dict[str, Any]:
    handler = TOOL_HANDLERS.get(name)
    if handler is None:
        raise ToolExecutionError("Ferramenta não disponível.")
    return handler(db, organization, conversation, payload)
