"""Contrato neutro para provedores de IA do chatbot."""

from __future__ import annotations

from collections.abc import AsyncIterator
from dataclasses import dataclass, field
from typing import Any, Protocol


AI_RATE_LIMIT_MESSAGE = "O assistente está com alta demanda no momento. Aguarde um instante e tente novamente."


class AIConfigurationError(RuntimeError):
    """Configuração de IA ausente para execução real."""


class AIProviderUnavailableError(RuntimeError):
    """Provedor de IA indisponível ou modelo temporariamente indisponível."""


class AIProviderRateLimitError(RuntimeError):
    """Provedor de IA recusou a chamada por limite de taxa ou quota."""


class AIProviderResponseError(RuntimeError):
    """Provedor de IA retornou uma resposta inválida ou erro não recuperável."""


@dataclass(frozen=True)
class AIToolCall:
    id: str
    name: str
    arguments: dict[str, Any] = field(default_factory=dict)


@dataclass(frozen=True)
class AIFunctionResult:
    name: str
    call_id: str
    result: dict[str, Any]


@dataclass(frozen=True)
class AIInteractionResult:
    text: str = ""
    tool_calls: list[AIToolCall] = field(default_factory=list)
    interaction_id: str | None = None
    model: str | None = None


class AIProvider(Protocol):
    def is_configured(self) -> bool:
        """Indica se o provider pode chamar o serviço externo."""

    async def generate_with_tools(
        self,
        system_prompt: str,
        message: str,
        tools: list[dict[str, Any]],
    ) -> AIInteractionResult:
        """Executa primeira interação com ferramentas disponíveis."""

    def stream_text(
        self,
        system_prompt: str,
        message: str,
        previous_interaction_id: str | None = None,
        function_results: list[AIFunctionResult] | None = None,
    ) -> AsyncIterator[str]:
        """Transmite texto final do modelo."""


def create_ai_provider() -> AIProvider:
    from app.services.ai.gemini_client import GeminiAIProvider

    return GeminiAIProvider()
