"""Schemas Pydantic para chatbot multitenant e painel administrativo."""

from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator


class ChatStreamRequest(BaseModel):
    """Payload público do endpoint de streaming."""

    organization_slug: str = Field(min_length=2, max_length=80, pattern=r"^[a-z0-9-]+$")
    conversation_id: Optional[int] = Field(default=None, ge=1)
    message: str = Field(min_length=1, max_length=2000)

    @field_validator("message")
    @classmethod
    def strip_message(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("A mensagem não pode ser vazia.")
        return value


class KnowledgeSectionSource(BaseModel):
    """Trecho retornado pela recuperação de conhecimento."""

    id: int
    section_key: str
    title: str
    content: str


class OrganizationOut(BaseModel):
    id: int
    name: str
    slug: str
    product_type: str
    assistant_name: str
    assistant_tone: str
    welcome_message: str
    primary_color: str

    class Config:
        from_attributes = True


class OrganizationSettingsUpdate(BaseModel):
    assistant_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    assistant_tone: Optional[str] = Field(default=None, min_length=5, max_length=500)
    welcome_message: Optional[str] = Field(default=None, min_length=5)
    primary_color: Optional[str] = Field(default=None, pattern=r"^#?[0-9A-Fa-f]{6}$")


class MessageOut(BaseModel):
    id: int
    role: str
    content: str
    citations: list[dict[str, Any]]
    tools: list[dict[str, Any]]
    created_at: Optional[datetime]


class ConversationOut(BaseModel):
    id: int
    organization_id: int
    visitor_id: str
    visitor_name: Optional[str]
    visitor_email: Optional[EmailStr]
    status: str
    started_at: Optional[datetime]
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True


class ConversationDetailOut(ConversationOut):
    messages: list[MessageOut]


class LeadOut(BaseModel):
    id: int
    conversation_id: int
    name: str
    email: Optional[EmailStr]
    phone: Optional[str]
    company: Optional[str]
    interest: Optional[str]
    status: str
    consent_at: datetime
    created_at: Optional[datetime]

    class Config:
        from_attributes = True


class KnowledgeSectionUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=160)
    content: Optional[str] = Field(default=None, min_length=1)
    keywords: Optional[str] = None
    display_order: Optional[int] = Field(default=None, ge=0)


class KnowledgeDocumentOut(BaseModel):
    id: int
    title: str
    slug: str
    status: str
    created_at: Optional[datetime]
    updated_at: Optional[datetime]
    sections: list[KnowledgeSectionSource]


class KnowledgeDocumentStatusUpdate(BaseModel):
    status: str = Field(pattern=r"^(draft|published|archived)$")
