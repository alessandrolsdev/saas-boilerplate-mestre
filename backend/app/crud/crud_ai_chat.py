"""CRUD do domínio de chatbot multitenant."""

import json
from typing import Any, Optional

from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.models.ai_chat import (
    AssistantEvent,
    Conversation,
    DemoRequest,
    HandoffRequest,
    KnowledgeDocument,
    KnowledgeSection,
    Lead,
    Message,
    Organization,
    OrganizationMember,
)


def get_organization_by_slug(db: Session, slug: str) -> Optional[Organization]:
    return db.query(Organization).filter(Organization.slug == slug).first()


def list_organizations(db: Session) -> list[Organization]:
    return db.query(Organization).order_by(Organization.name.asc()).all()


def upsert_organization(db: Session, payload: dict[str, Any]) -> Organization:
    organization = get_organization_by_slug(db, payload["slug"])
    if organization is None:
        organization = Organization(**payload)
        db.add(organization)
    else:
        for key, value in payload.items():
            setattr(organization, key, value)
    db.commit()
    db.refresh(organization)
    return organization


def upsert_knowledge_document(
    db: Session,
    organization_id: int,
    title: str,
    slug: str,
    status: str = "published",
) -> KnowledgeDocument:
    document = (
        db.query(KnowledgeDocument)
        .filter(
            KnowledgeDocument.organization_id == organization_id,
            KnowledgeDocument.slug == slug,
        )
        .first()
    )
    if document is None:
        document = KnowledgeDocument(
            organization_id=organization_id,
            title=title,
            slug=slug,
            status=status,
        )
        db.add(document)
    else:
        document.title = title
        document.status = status
    db.commit()
    db.refresh(document)
    return document


def replace_knowledge_sections(
    db: Session,
    organization_id: int,
    document_id: int,
    sections: list[dict[str, Any]],
) -> list[KnowledgeSection]:
    db.query(KnowledgeSection).filter(KnowledgeSection.document_id == document_id).delete()
    created_sections = []
    for section in sections:
        created = KnowledgeSection(
            organization_id=organization_id,
            document_id=document_id,
            section_key=section["section_key"],
            title=section["title"],
            content=section["content"],
            keywords=section.get("keywords"),
            display_order=section.get("display_order", 0),
        )
        db.add(created)
        created_sections.append(created)
    db.commit()
    for section in created_sections:
        db.refresh(section)
    return created_sections


def get_conversation_for_org(
    db: Session,
    organization_id: int,
    conversation_id: int,
) -> Optional[Conversation]:
    return (
        db.query(Conversation)
        .filter(
            Conversation.id == conversation_id,
            Conversation.organization_id == organization_id,
        )
        .first()
    )


def create_conversation(
    db: Session,
    organization_id: int,
    visitor_id: str,
    visitor_name: Optional[str] = None,
    visitor_email: Optional[str] = None,
) -> Conversation:
    conversation = Conversation(
        organization_id=organization_id,
        visitor_id=visitor_id,
        visitor_name=visitor_name,
        visitor_email=visitor_email,
    )
    db.add(conversation)
    db.commit()
    db.refresh(conversation)
    return conversation


def create_message(
    db: Session,
    conversation_id: int,
    role: str,
    content: str,
    citations: Optional[list[dict[str, Any]]] = None,
    tools: Optional[list[dict[str, Any]]] = None,
) -> Message:
    message = Message(
        conversation_id=conversation_id,
        role=role,
        content=content,
        citations_json=json.dumps(citations or [], ensure_ascii=False),
        tool_data_json=json.dumps(tools or [], ensure_ascii=False),
    )
    db.add(message)
    db.commit()
    db.refresh(message)
    return message


def log_event(
    db: Session,
    organization_id: int,
    event_type: str,
    payload: dict[str, Any],
    conversation_id: Optional[int] = None,
) -> AssistantEvent:
    event = AssistantEvent(
        organization_id=organization_id,
        conversation_id=conversation_id,
        event_type=event_type,
        payload_json=json.dumps(payload, ensure_ascii=False),
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


def list_conversations(db: Session, organization_id: int, limit: int = 50) -> list[Conversation]:
    return (
        db.query(Conversation)
        .filter(Conversation.organization_id == organization_id)
        .order_by(Conversation.updated_at.desc(), Conversation.started_at.desc())
        .limit(limit)
        .all()
    )


def get_conversation_detail(db: Session, organization_id: int, conversation_id: int) -> Optional[Conversation]:
    return (
        db.query(Conversation)
        .options(joinedload(Conversation.messages))
        .filter(Conversation.organization_id == organization_id, Conversation.id == conversation_id)
        .first()
    )


def list_leads(db: Session, organization_id: int) -> list[Lead]:
    return (
        db.query(Lead)
        .filter(Lead.organization_id == organization_id)
        .order_by(Lead.created_at.desc())
        .all()
    )


def list_demo_requests(db: Session, organization_id: int) -> list[DemoRequest]:
    return (
        db.query(DemoRequest)
        .filter(DemoRequest.organization_id == organization_id)
        .order_by(DemoRequest.created_at.desc())
        .all()
    )


def list_handoff_requests(db: Session, organization_id: int) -> list[HandoffRequest]:
    return (
        db.query(HandoffRequest)
        .filter(HandoffRequest.organization_id == organization_id)
        .order_by(HandoffRequest.created_at.desc())
        .all()
    )


def list_knowledge_documents(db: Session, organization_id: int) -> list[KnowledgeDocument]:
    return (
        db.query(KnowledgeDocument)
        .options(joinedload(KnowledgeDocument.sections))
        .filter(KnowledgeDocument.organization_id == organization_id)
        .order_by(KnowledgeDocument.updated_at.desc())
        .all()
    )


def update_knowledge_section(
    db: Session,
    organization_id: int,
    section_id: int,
    payload: dict[str, Any],
) -> Optional[KnowledgeSection]:
    section = (
        db.query(KnowledgeSection)
        .filter(
            KnowledgeSection.organization_id == organization_id,
            KnowledgeSection.id == section_id,
        )
        .first()
    )
    if section is None:
        return None
    for key, value in payload.items():
        if value is not None:
            setattr(section, key, value)
    db.commit()
    db.refresh(section)
    return section


def update_document_status(
    db: Session,
    organization_id: int,
    document_id: int,
    status: str,
) -> Optional[KnowledgeDocument]:
    document = (
        db.query(KnowledgeDocument)
        .filter(
            KnowledgeDocument.organization_id == organization_id,
            KnowledgeDocument.id == document_id,
        )
        .first()
    )
    if document is None:
        return None
    document.status = status
    db.commit()
    db.refresh(document)
    return document


def update_organization_settings(
    db: Session,
    organization: Organization,
    payload: dict[str, Any],
) -> Organization:
    for key, value in payload.items():
        if value is not None:
            setattr(organization, key, value)
    db.commit()
    db.refresh(organization)
    return organization


def user_can_access_organization(db: Session, organization_id: int, user_id: int, is_superuser: bool) -> bool:
    if is_superuser:
        return True
    member_count = (
        db.query(func.count(OrganizationMember.user_id))
        .filter(OrganizationMember.organization_id == organization_id)
        .scalar()
        or 0
    )
    if member_count == 0:
        return True
    return (
        db.query(OrganizationMember)
        .filter(
            OrganizationMember.organization_id == organization_id,
            OrganizationMember.user_id == user_id,
        )
        .first()
        is not None
    )


def dashboard_metrics(db: Session, organization_id: int) -> dict[str, int]:
    unanswered = (
        db.query(func.count(AssistantEvent.id))
        .filter(
            AssistantEvent.organization_id == organization_id,
            AssistantEvent.event_type == "no_knowledge",
        )
        .scalar()
        or 0
    )
    return {
        "conversations": db.query(Conversation).filter(Conversation.organization_id == organization_id).count(),
        "leads": db.query(Lead).filter(Lead.organization_id == organization_id).count(),
        "demo_requests": db.query(DemoRequest).filter(DemoRequest.organization_id == organization_id).count(),
        "handoff_requests": db.query(HandoffRequest).filter(HandoffRequest.organization_id == organization_id).count(),
        "unanswered_questions": unanswered,
    }
