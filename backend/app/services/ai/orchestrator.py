"""Orquestração de conversa, recuperação, Claude e ferramentas."""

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
from app.services.ai.claude_client import ClaudeClient, ClaudeConfigurationError
from app.services.ai.prompts import NO_KNOWLEDGE_RESPONSE, build_system_prompt
from app.services.ai.retrieval import search_knowledge
from app.services.ai.tools import CLAUDE_TOOLS, ToolExecutionError, execute_tool


class ChatDomainError(ValueError):
    """Erro esperado de domínio do chat."""


@dataclass
class PreparedChat:
    organization: Organization
    conversation: Conversation
    payload: ChatStreamRequest
    sources: list[dict[str, str | int]]


class ChatOrchestrator:
    def __init__(self, db: Session, claude_client: Optional[ClaudeClient] = None) -> None:
        self.db = db
        self.claude_client = claude_client or ClaudeClient()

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

        try:
            async for event in self._stream_with_claude(prepared):
                yield event
        except ClaudeConfigurationError:
            async for event in self._stream_demo_response(prepared):
                yield event

    async def _stream_with_claude(self, prepared: PreparedChat) -> AsyncIterator[dict[str, Any]]:
        system_prompt = build_system_prompt(prepared.organization, prepared.sources)
        user_messages = [{"role": "user", "content": prepared.payload.message}]
        initial = await self.claude_client.create_message(
            system_prompt=system_prompt,
            messages=user_messages,
            tools=CLAUDE_TOOLS,
        )

        assistant_blocks, text_parts, tool_uses = self._extract_claude_blocks(initial)
        tool_results = []
        for tool_use in tool_uses:
            try:
                result = execute_tool(
                    self.db,
                    prepared.organization,
                    prepared.conversation,
                    tool_use["name"],
                    tool_use["input"],
                )
            except ToolExecutionError as exc:
                result = {"status": "rejected", "message": str(exc)}
            tool_results.append(
                {
                    "type": "tool_result",
                    "tool_use_id": tool_use["id"],
                    "content": json.dumps(result, ensure_ascii=False),
                }
            )

        if tool_results:
            messages = [
                {"role": "user", "content": prepared.payload.message},
                {"role": "assistant", "content": assistant_blocks},
                {"role": "user", "content": tool_results},
            ]
            answer_parts = []
            async for text in self.claude_client.stream_message(system_prompt, messages):
                answer_parts.append(text)
                yield {"type": "text", "data": {"content": text}}
            answer = "".join(answer_parts).strip()
        else:
            answer = "".join(text_parts).strip()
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
            tools=tool_uses,
        )
        yield {"type": "sources", "data": {"sources": prepared.sources}}
        if tool_uses:
            yield {"type": "actions", "data": {"tools": tool_uses}}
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

    def _extract_claude_blocks(self, message) -> tuple[list[dict[str, Any]], list[str], list[dict[str, Any]]]:
        assistant_blocks = []
        text_parts = []
        tool_uses = []
        for block in message.content:
            block_type = getattr(block, "type", None)
            if block_type == "text":
                text = getattr(block, "text", "")
                text_parts.append(text)
                assistant_blocks.append({"type": "text", "text": text})
            elif block_type == "tool_use":
                tool_payload = {
                    "type": "tool_use",
                    "id": getattr(block, "id"),
                    "name": getattr(block, "name"),
                    "input": getattr(block, "input", {}),
                }
                assistant_blocks.append(tool_payload)
                tool_uses.append(
                    {
                        "id": tool_payload["id"],
                        "name": tool_payload["name"],
                        "input": tool_payload["input"],
                    }
                )
        return assistant_blocks, text_parts, tool_uses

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
