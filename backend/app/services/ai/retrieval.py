"""Recuperação textual simples e isolada por organização."""

from __future__ import annotations

import re

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.ai_chat import KnowledgeDocument, KnowledgeSection


STOP_WORDS = {
    "a",
    "o",
    "as",
    "os",
    "de",
    "da",
    "do",
    "das",
    "dos",
    "em",
    "um",
    "uma",
    "para",
    "por",
    "com",
    "que",
    "qual",
    "quais",
    "como",
    "sobre",
    "tem",
    "há",
    "ha",
}


def tokenize_query(query: str) -> list[str]:
    terms = re.findall(r"[a-zA-Z0-9À-ÿ]+", query.lower())
    return [term for term in terms if len(term) >= 3 and term not in STOP_WORDS]


def section_to_source(section: KnowledgeSection) -> dict[str, str | int]:
    return {
        "id": section.id,
        "section_key": section.section_key,
        "title": section.title,
        "content": section.content,
    }


def _base_query(db: Session, organization_id: int):
    return (
        db.query(KnowledgeSection)
        .join(KnowledgeDocument, KnowledgeSection.document_id == KnowledgeDocument.id)
        .filter(
            KnowledgeSection.organization_id == organization_id,
            KnowledgeDocument.status == "published",
        )
    )


def _postgres_search(db: Session, organization_id: int, query: str, limit: int) -> list[dict[str, str | int]]:
    search_text = func.concat(
        KnowledgeSection.title,
        " ",
        KnowledgeSection.content,
        " ",
        func.coalesce(KnowledgeSection.keywords, ""),
    )
    vector = func.to_tsvector("portuguese", search_text)
    ts_query = func.plainto_tsquery("portuguese", query)
    rank = func.ts_rank(vector, ts_query).label("rank")

    rows = (
        db.query(KnowledgeSection, rank)
        .join(KnowledgeDocument, KnowledgeSection.document_id == KnowledgeDocument.id)
        .filter(
            KnowledgeSection.organization_id == organization_id,
            KnowledgeDocument.status == "published",
            vector.op("@@")(ts_query),
        )
        .order_by(rank.desc(), KnowledgeSection.display_order.asc())
        .limit(limit)
        .all()
    )
    return [section_to_source(section) for section, _rank in rows]


def _sqlite_search(db: Session, organization_id: int, query: str, limit: int) -> list[dict[str, str | int]]:
    terms = tokenize_query(query)
    sections = _base_query(db, organization_id).order_by(KnowledgeSection.display_order.asc()).all()

    if not terms:
        return [section_to_source(section) for section in sections[:limit]]

    scored_sections: list[tuple[int, KnowledgeSection]] = []
    for section in sections:
        haystack = " ".join(
            [
                section.title or "",
                section.content or "",
                section.keywords or "",
                section.section_key or "",
            ]
        ).lower()
        score = sum(haystack.count(term) for term in terms)
        if score > 0:
            scored_sections.append((score, section))

    scored_sections.sort(key=lambda item: (-item[0], item[1].display_order))
    return [section_to_source(section) for _score, section in scored_sections[:limit]]


def search_knowledge(db: Session, organization_id: int, query: str, limit: int = 4) -> list[dict[str, str | int]]:
    """Busca até quatro trechos relevantes da organização correta."""
    if db.bind and db.bind.dialect.name == "postgresql":
        try:
            results = _postgres_search(db, organization_id, query, limit)
            if results:
                return results
        except Exception:
            db.rollback()
    return _sqlite_search(db, organization_id, query, limit)
