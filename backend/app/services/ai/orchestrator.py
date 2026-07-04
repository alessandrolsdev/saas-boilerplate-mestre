"""Orquestração de conversa, recuperação, provider de IA e ferramentas."""

from __future__ import annotations

import asyncio
import json
import uuid
from dataclasses import dataclass
from typing import Any, AsyncIterator, Optional

from sqlalchemy.orm import Session

from app.crud import crud_ai_chat
from app.models.ai_chat import Conversation, Organization
from app.schemas.ai_chat import ChatStreamRequest
from app.services.ai.prompts import NO_KNOWLEDGE_RESPONSE, build_system_prompt, sanitize_assistant_text
from app.services.ai.provider import (
    AIFunctionResult,
    AIProvider,
    AIProviderRateLimitError,
    AIProviderUnavailableError,
    AI_RATE_LIMIT_MESSAGE,
    create_ai_provider,
)
from app.services.ai.retrieval import search_knowledge
from app.services.ai.tools import AI_TOOLS, ToolExecutionError, execute_tool


class ChatDomainError(ValueError):
    """Erro esperado de domínio do chat."""


@dataclass
class PreparedChat:
    organization: Organization
    conversation: Conversation
    payload: ChatStreamRequest
    sources: list[dict[str, str | int]]


class ChatOrchestrator:
    def __init__(self, db: Session, ai_provider: Optional[AIProvider] = None) -> None:
        self.db = db
        self.ai_provider = ai_provider or create_ai_provider()

    def prepare(self, payload: ChatStreamRequest) -> PreparedChat:
        organization = crud_ai_chat.get_organization_by_slug(self.db, payload.organization_slug)
        if organization is None:
            raise ChatDomainError("Organização não encontrada.")

        if payload.conversation_id:
            conversation = crud_ai_chat.get_conversation_for_org(
                self.db,
                organization.id,
                payload.conversation_id,
            )
            if conversation is None:
                raise ChatDomainError("Conversa não encontrada para esta organização.")
        else:
            conversation = crud_ai_chat.create_conversation(
                self.db,
                organization.id,
                visitor_id=str(uuid.uuid4()),
            )

        crud_ai_chat.create_message(self.db, conversation.id, "user", payload.message)
        sources = search_knowledge(self.db, organization.id, payload.message, limit=4)
        return PreparedChat(
            organization=organization,
            conversation=conversation,
            payload=payload,
            sources=sources,
        )

    async def stream(self, prepared: PreparedChat) -> AsyncIterator[dict[str, Any]]:
        yield {
            "type": "meta",
            "data": {
                "conversation_id": prepared.conversation.id,
                "organization_slug": prepared.organization.slug,
                "assistant_name": prepared.organization.assistant_name,
            },
        }

        action_result = self._try_direct_action(prepared)
        if action_result is not None:
            answer = action_result["answer"]
            tools = action_result["tools"]
            async for chunk in self._emit_text(answer):
                yield chunk
            crud_ai_chat.create_message(
                self.db,
                prepared.conversation.id,
                "assistant",
                answer,
                citations=prepared.sources,
                tools=tools,
            )
            yield {"type": "sources", "data": {"sources": prepared.sources}}
            yield {"type": "actions", "data": {"tools": tools}}
            yield {"type": "done", "data": {"conversation_id": prepared.conversation.id}}
            return

        if not prepared.sources:
            crud_ai_chat.log_event(
                self.db,
                prepared.organization.id,
                "no_knowledge",
                {"message": prepared.payload.message},
                prepared.conversation.id,
            )
            async for chunk in self._emit_text(NO_KNOWLEDGE_RESPONSE):
                yield chunk
            crud_ai_chat.create_message(
                self.db,
                prepared.conversation.id,
                "assistant",
                NO_KNOWLEDGE_RESPONSE,
                citations=[],
                tools=[],
            )
            yield {"type": "sources", "data": {"sources": []}}
            yield {"type": "done", "data": {"conversation_id": prepared.conversation.id}}
            return

        if not self.ai_provider.is_configured():
            crud_ai_chat.log_event(
                self.db,
                prepared.organization.id,
                "ai_demo_mode",
                {"provider": "gemini", "reason": "missing_api_key"},
                prepared.conversation.id,
            )
            async for event in self._stream_demo_response(prepared):
                yield event
            return

        try:
            async for event in self._stream_with_provider(prepared):
                yield event
        except (AIProviderRateLimitError, AIProviderUnavailableError):
            async for event in self._stream_provider_limit_response(prepared):
                yield event

    async def _stream_with_provider(self, prepared: PreparedChat) -> AsyncIterator[dict[str, Any]]:
        system_prompt = build_system_prompt(prepared.organization, prepared.sources)
        initial = await self.ai_provider.generate_with_tools(
            system_prompt=system_prompt,
            message=prepared.payload.message,
            tools=AI_TOOLS,
        )

        tool_actions = []
        tool_results = []
        for tool_call in initial.tool_calls:
            try:
                result = execute_tool(
                    self.db,
                    prepared.organization,
                    prepared.conversation,
                    tool_call.name,
                    tool_call.arguments,
                )
            except ToolExecutionError as exc:
                result = {"status": "rejected", "message": str(exc)}
            tool_actions.append(
                {
                    "id": tool_call.id,
                    "name": tool_call.name,
                    "input": tool_call.arguments,
                    "result": result,
                }
            )
            tool_results.append(
                AIFunctionResult(name=tool_call.name, call_id=tool_call.id, result=result)
            )

        if tool_results:
            answer_parts = []
            async for text in self.ai_provider.stream_text(
                system_prompt,
                prepared.payload.message,
                previous_interaction_id=initial.interaction_id,
                function_results=tool_results,
            ):
                answer_parts.append(text)
            answer = sanitize_assistant_text("".join(answer_parts))
            async for chunk in self._emit_text(answer):
                yield chunk
        else:
            answer = sanitize_assistant_text(initial.text)
            async for chunk in self._emit_text(answer):
                yield chunk

        if not answer:
            answer = NO_KNOWLEDGE_RESPONSE

        crud_ai_chat.create_message(
            self.db,
            prepared.conversation.id,
            "assistant",
            answer,
            citations=prepared.sources,
            tools=tool_actions,
        )
        yield {"type": "sources", "data": {"sources": prepared.sources}}
        if tool_actions:
            yield {"type": "actions", "data": {"tools": tool_actions}}
        yield {"type": "done", "data": {"conversation_id": prepared.conversation.id}}

    async def _stream_provider_limit_response(self, prepared: PreparedChat) -> AsyncIterator[dict[str, Any]]:
        async for chunk in self._emit_text(AI_RATE_LIMIT_MESSAGE):
            yield chunk
        crud_ai_chat.create_message(
            self.db,
            prepared.conversation.id,
            "assistant",
            AI_RATE_LIMIT_MESSAGE,
            citations=prepared.sources,
            tools=[],
        )
        yield {"type": "sources", "data": {"sources": prepared.sources}}
        yield {"type": "done", "data": {"conversation_id": prepared.conversation.id}}

    async def _stream_demo_response(self, prepared: PreparedChat) -> AsyncIterator[dict[str, Any]]:
        source = prepared.sources[0]
        answer = (
            f"{source['title']}: {source['content']} "
            "Essa resposta usa apenas a base demonstrativa desta empresa."
        )
        async for chunk in self._emit_text(answer):
            yield chunk
        crud_ai_chat.create_message(
            self.db,
            prepared.conversation.id,
            "assistant",
            answer,
            citations=prepared.sources,
            tools=[],
        )
        yield {"type": "sources", "data": {"sources": prepared.sources}}
        yield {"type": "done", "data": {"conversation_id": prepared.conversation.id}}

    async def _emit_text(self, text: str) -> AsyncIterator[dict[str, Any]]:
        words = text.split()
        chunk = []
        for word in words:
            chunk.append(word)
            if len(" ".join(chunk)) >= 56:
                yield {"type": "text", "data": {"content": " ".join(chunk) + " "}}
                chunk = []
                await asyncio.sleep(0)
        if chunk:
            yield {"type": "text", "data": {"content": " ".join(chunk)}}

    def _try_direct_action(self, prepared: PreparedChat) -> Optional[dict[str, Any]]:
        message = prepared.payload.message
        if not message.startswith("ACTION:"):
            return None
        try:
            action_name, raw_payload = message.split(" ", 1)
            tool_name = action_name.replace("ACTION:", "").strip()
            payload = json.loads(raw_payload)
            result = execute_tool(
                self.db,
                prepared.organization,
                prepared.conversation,
                tool_name,
                payload,
            )
        except (ValueError, json.JSONDecodeError, ToolExecutionError) as exc:
            result = {"status": "rejected", "message": str(exc)}
            tool_name = "unknown"

        answer = result.get("message", "Solicitação registrada.")
        return {
            "answer": answer,
            "tools": [{"name": tool_name, "result": result}],
        }
