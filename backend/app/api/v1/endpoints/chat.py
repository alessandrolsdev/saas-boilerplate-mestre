"""Endpoint público de chat com streaming SSE."""

import json
import logging
import time
from collections import defaultdict, deque
from typing import Deque

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.api import deps
from app.core.config import settings
from app.schemas.ai_chat import ChatStreamRequest
from app.services.ai.orchestrator import ChatDomainError, ChatOrchestrator

router = APIRouter()
logger = logging.getLogger(__name__)

RateBucket = Deque[float]
rate_limits: dict[str, RateBucket] = defaultdict(deque)


def _sse(event_type: str, data: dict) -> str:
    return f"event: {event_type}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"


def _rate_limit_key(request: Request, organization_slug: str) -> str:
    forwarded_for = request.headers.get("x-forwarded-for")
    if forwarded_for:
        client_ip = forwarded_for.split(",", 1)[0].strip()
    elif request.client:
        client_ip = request.client.host
    else:
        client_ip = "unknown"
    return f"{client_ip}:{organization_slug}"


def _enforce_rate_limit(key: str) -> None:
    now = time.monotonic()
    bucket = rate_limits[key]
    window = settings.CHAT_RATE_LIMIT_WINDOW_SECONDS
    while bucket and now - bucket[0] > window:
        bucket.popleft()
    if len(bucket) >= settings.CHAT_RATE_LIMIT_MAX_MESSAGES:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Muitas mensagens em pouco tempo. Aguarde antes de tentar novamente.",
        )
    bucket.append(now)


@router.post("/stream")
async def stream_chat(
    payload: ChatStreamRequest,
    request: Request,
    db: Session = Depends(deps.get_db),
):
    """Valida, persiste e transmite resposta do assistente por Server-Sent Events."""
    if len(payload.message) > settings.CHAT_MESSAGE_MAX_CHARS:
        raise HTTPException(status_code=400, detail="Mensagem acima do tamanho permitido.")

    _enforce_rate_limit(_rate_limit_key(request, payload.organization_slug))

    orchestrator = ChatOrchestrator(db)
    try:
        prepared = orchestrator.prepare(payload)
    except ChatDomainError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    async def event_stream():
        try:
            async for event in orchestrator.stream(prepared):
                yield _sse(event["type"], event["data"])
        except Exception:
            logger.exception("Erro ao processar chat SSE")
            yield _sse(
                "error",
                {
                    "message": "Não foi possível processar a mensagem agora. Tente novamente em instantes.",
                },
            )

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
