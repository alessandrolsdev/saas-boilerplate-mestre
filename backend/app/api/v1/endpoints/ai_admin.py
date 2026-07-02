"""Endpoints administrativos do chatbot."""

import json

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.api import deps
from app.crud import crud_ai_chat
from app.models.user import User
from app.schemas.ai_chat import (
    KnowledgeDocumentStatusUpdate,
    KnowledgeSectionUpdate,
    OrganizationSettingsUpdate,
)

router = APIRouter()


def _serialize_message(message):
    return {
        "id": message.id,
        "role": message.role,
        "content": message.content,
        "citations": json.loads(message.citations_json or "[]"),
        "tools": json.loads(message.tool_data_json or "[]"),
        "created_at": message.created_at,
    }


def _get_admin_organization(
    organization_slug: str,
    db: Session,
    current_user: User,
):
    organization = crud_ai_chat.get_organization_by_slug(db, organization_slug)
    if organization is None:
        raise HTTPException(status_code=404, detail="Organização não encontrada.")
    if not crud_ai_chat.user_can_access_organization(
        db,
        organization.id,
        current_user.id,
        current_user.is_superuser,
    ):
        raise HTTPException(status_code=403, detail="Sem acesso a esta organização.")
    return organization


@router.get("/organizations")
def list_organizations(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
):
    organizations = crud_ai_chat.list_organizations(db)
    return [
        organization
        for organization in organizations
        if crud_ai_chat.user_can_access_organization(
            db,
            organization.id,
            current_user.id,
            current_user.is_superuser,
        )
    ]


@router.get("/dashboard")
def get_ai_dashboard(
    organization_slug: str = Query(...),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
):
    organization = _get_admin_organization(organization_slug, db, current_user)
    metrics = crud_ai_chat.dashboard_metrics(db, organization.id)
    recent_conversations = crud_ai_chat.list_conversations(db, organization.id, limit=5)
    return {
        "organization": organization,
        "metrics": metrics,
        "recent_conversations": recent_conversations,
    }


@router.get("/conversations")
def list_ai_conversations(
    organization_slug: str = Query(...),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
):
    organization = _get_admin_organization(organization_slug, db, current_user)
    return crud_ai_chat.list_conversations(db, organization.id)


@router.get("/conversations/{conversation_id}")
def get_ai_conversation(
    conversation_id: int,
    organization_slug: str = Query(...),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
):
    organization = _get_admin_organization(organization_slug, db, current_user)
    conversation = crud_ai_chat.get_conversation_detail(db, organization.id, conversation_id)
    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversa não encontrada.")
    return {
        "id": conversation.id,
        "organization_id": conversation.organization_id,
        "visitor_id": conversation.visitor_id,
        "visitor_name": conversation.visitor_name,
        "visitor_email": conversation.visitor_email,
        "status": conversation.status,
        "started_at": conversation.started_at,
        "updated_at": conversation.updated_at,
        "messages": [_serialize_message(message) for message in conversation.messages],
    }


@router.get("/leads")
def list_ai_leads(
    organization_slug: str = Query(...),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
):
    organization = _get_admin_organization(organization_slug, db, current_user)
    return {
        "leads": crud_ai_chat.list_leads(db, organization.id),
        "demo_requests": crud_ai_chat.list_demo_requests(db, organization.id),
        "handoff_requests": crud_ai_chat.list_handoff_requests(db, organization.id),
    }


@router.get("/knowledge")
def list_ai_knowledge(
    organization_slug: str = Query(...),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
):
    organization = _get_admin_organization(organization_slug, db, current_user)
    documents = crud_ai_chat.list_knowledge_documents(db, organization.id)
    return [
        {
            "id": document.id,
            "title": document.title,
            "slug": document.slug,
            "status": document.status,
            "created_at": document.created_at,
            "updated_at": document.updated_at,
            "sections": [
                {
                    "id": section.id,
                    "section_key": section.section_key,
                    "title": section.title,
                    "content": section.content,
                    "keywords": section.keywords,
                    "display_order": section.display_order,
                }
                for section in sorted(document.sections, key=lambda item: item.display_order)
            ],
        }
        for document in documents
    ]


@router.patch("/knowledge/sections/{section_id}")
def update_ai_knowledge_section(
    section_id: int,
    payload: KnowledgeSectionUpdate,
    organization_slug: str = Query(...),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
):
    organization = _get_admin_organization(organization_slug, db, current_user)
    section = crud_ai_chat.update_knowledge_section(
        db,
        organization.id,
        section_id,
        payload.model_dump(exclude_unset=True),
    )
    if section is None:
        raise HTTPException(status_code=404, detail="Seção não encontrada.")
    return section


@router.patch("/knowledge/documents/{document_id}/status")
def update_ai_knowledge_document_status(
    document_id: int,
    payload: KnowledgeDocumentStatusUpdate,
    organization_slug: str = Query(...),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
):
    organization = _get_admin_organization(organization_slug, db, current_user)
    document = crud_ai_chat.update_document_status(db, organization.id, document_id, payload.status)
    if document is None:
        raise HTTPException(status_code=404, detail="Documento não encontrado.")
    return document


@router.get("/settings")
def get_ai_settings(
    organization_slug: str = Query(...),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
):
    return _get_admin_organization(organization_slug, db, current_user)


@router.patch("/settings")
def update_ai_settings(
    payload: OrganizationSettingsUpdate,
    organization_slug: str = Query(...),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
):
    organization = _get_admin_organization(organization_slug, db, current_user)
    return crud_ai_chat.update_organization_settings(
        db,
        organization,
        payload.model_dump(exclude_unset=True),
    )
