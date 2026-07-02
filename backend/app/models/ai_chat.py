"""
Modelos do chatbot empresarial multitenant.

As tabelas abaixo ficam isoladas do domínio financeiro/beleza/academia atual e
guardam organizações, conhecimento, conversas e ações executadas pelo assistente.
"""

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.base_class import Base


class Organization(Base):
    """Organização demonstrativa atendida pelo mesmo motor de IA."""

    __tablename__ = "organizations"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    slug = Column(String(80), unique=True, nullable=False, index=True)
    product_type = Column(String(40), nullable=False, index=True)
    assistant_name = Column(String(120), nullable=False)
    assistant_tone = Column(String(500), nullable=False)
    welcome_message = Column(Text, nullable=False)
    primary_color = Column(String(20), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    members = relationship("OrganizationMember", back_populates="organization", cascade="all, delete-orphan")
    documents = relationship("KnowledgeDocument", back_populates="organization", cascade="all, delete-orphan")
    sections = relationship("KnowledgeSection", back_populates="organization", cascade="all, delete-orphan")
    conversations = relationship("Conversation", back_populates="organization", cascade="all, delete-orphan")
    leads = relationship("Lead", back_populates="organization", cascade="all, delete-orphan")
    handoff_requests = relationship("HandoffRequest", back_populates="organization", cascade="all, delete-orphan")
    demo_requests = relationship("DemoRequest", back_populates="organization", cascade="all, delete-orphan")
    events = relationship("AssistantEvent", back_populates="organization", cascade="all, delete-orphan")


class OrganizationMember(Base):
    """Vínculo entre usuário administrativo e organização."""

    __tablename__ = "organization_members"

    organization_id = Column(Integer, ForeignKey("organizations.id"), primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), primary_key=True)
    role = Column(String(40), nullable=False, default="admin")

    organization = relationship("Organization", back_populates="members")
    user = relationship("User")


class KnowledgeDocument(Base):
    """Documento versionado de conhecimento de uma organização."""

    __tablename__ = "knowledge_documents"
    __table_args__ = (UniqueConstraint("organization_id", "slug", name="uq_knowledge_document_org_slug"),)

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=False, index=True)
    title = Column(String(160), nullable=False)
    slug = Column(String(120), nullable=False)
    status = Column(String(40), nullable=False, default="published", index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    organization = relationship("Organization", back_populates="documents")
    sections = relationship("KnowledgeSection", back_populates="document", cascade="all, delete-orphan")


class KnowledgeSection(Base):
    """Trecho recuperável de um documento de conhecimento."""

    __tablename__ = "knowledge_sections"
    __table_args__ = (
        UniqueConstraint("document_id", "section_key", name="uq_knowledge_section_document_key"),
    )

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=False, index=True)
    document_id = Column(Integer, ForeignKey("knowledge_documents.id"), nullable=False, index=True)
    section_key = Column(String(120), nullable=False, index=True)
    title = Column(String(160), nullable=False)
    content = Column(Text, nullable=False)
    keywords = Column(Text, nullable=True)
    display_order = Column(Integer, nullable=False, default=0)

    organization = relationship("Organization", back_populates="sections")
    document = relationship("KnowledgeDocument", back_populates="sections")


class Conversation(Base):
    """Conversa de visitante com o assistente."""

    __tablename__ = "conversations"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=False, index=True)
    visitor_id = Column(String(120), nullable=False, index=True)
    visitor_name = Column(String(160), nullable=True)
    visitor_email = Column(String(160), nullable=True)
    status = Column(String(40), nullable=False, default="open", index=True)
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    organization = relationship("Organization", back_populates="conversations")
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")
    leads = relationship("Lead", back_populates="conversation")
    handoff_requests = relationship("HandoffRequest", back_populates="conversation")
    demo_requests = relationship("DemoRequest", back_populates="conversation")
    events = relationship("AssistantEvent", back_populates="conversation")


class Message(Base):
    """Mensagem persistida da conversa, incluindo fontes e ferramentas."""

    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("conversations.id"), nullable=False, index=True)
    role = Column(String(40), nullable=False, index=True)
    content = Column(Text, nullable=False)
    citations_json = Column(Text, nullable=False, default="[]")
    tool_data_json = Column(Text, nullable=False, default="[]")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    conversation = relationship("Conversation", back_populates="messages")


class Lead(Base):
    """Lead criado pelo assistente após consentimento explícito."""

    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=False, index=True)
    conversation_id = Column(Integer, ForeignKey("conversations.id"), nullable=False, index=True)
    name = Column(String(160), nullable=False)
    email = Column(String(160), nullable=True, index=True)
    phone = Column(String(40), nullable=True)
    company = Column(String(160), nullable=True)
    interest = Column(String(500), nullable=True)
    status = Column(String(40), nullable=False, default="new", index=True)
    consent_at = Column(DateTime(timezone=True), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    organization = relationship("Organization", back_populates="leads")
    conversation = relationship("Conversation", back_populates="leads")


class HandoffRequest(Base):
    """Pedido de atendimento humano registrado pelo assistente."""

    __tablename__ = "handoff_requests"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=False, index=True)
    conversation_id = Column(Integer, ForeignKey("conversations.id"), nullable=False, index=True)
    reason = Column(String(500), nullable=False)
    preferred_contact = Column(String(160), nullable=True)
    status = Column(String(40), nullable=False, default="open", index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    organization = relationship("Organization", back_populates="handoff_requests")
    conversation = relationship("Conversation", back_populates="handoff_requests")


class DemoRequest(Base):
    """Solicitação de demonstração; não representa confirmação de agenda."""

    __tablename__ = "demo_requests"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=False, index=True)
    conversation_id = Column(Integer, ForeignKey("conversations.id"), nullable=False, index=True)
    name = Column(String(160), nullable=False)
    email = Column(String(160), nullable=True)
    phone = Column(String(40), nullable=True)
    preferred_date = Column(String(120), nullable=True)
    notes = Column(Text, nullable=True)
    status = Column(String(40), nullable=False, default="requested", index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    organization = relationship("Organization", back_populates="demo_requests")
    conversation = relationship("Conversation", back_populates="demo_requests")


class AssistantEvent(Base):
    """Evento técnico/auditável produzido pelo assistente."""

    __tablename__ = "assistant_events"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=False, index=True)
    conversation_id = Column(Integer, ForeignKey("conversations.id"), nullable=True, index=True)
    event_type = Column(String(80), nullable=False, index=True)
    payload_json = Column(Text, nullable=False, default="{}")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    organization = relationship("Organization", back_populates="events")
    conversation = relationship("Conversation", back_populates="events")
