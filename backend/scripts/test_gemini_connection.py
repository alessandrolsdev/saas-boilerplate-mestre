"""Smoke test manual para validar conexão com Gemini Developer API."""

from __future__ import annotations

import os
import sys

from dotenv import load_dotenv
from google import genai


def main() -> int:
    load_dotenv()
    api_key = os.getenv("GEMINI_API_KEY")
    model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash")
    if not api_key:
        print("Falha: GEMINI_API_KEY não está configurada.")
        return 1

    print(f"Modelo: {model}")
    try:
        client = genai.Client(api_key=api_key)
        interaction = client.interactions.create(
            model=model,
            input="Responda em uma frase curta: conexão Gemini validada.",
            system_instruction="Você é um verificador técnico. Não imprima segredos.",
            generation_config={"temperature": 0},
            timeout=30.0,
        )
    except Exception as exc:
        print(f"Falha: {exc.__class__.__name__}: {exc}")
        return 1

    response_text = getattr(interaction, "output_text", None) or ""
    usage = getattr(interaction, "usage", None)
    print("Sucesso: conexão validada.")
    if response_text:
        print(f"Resposta: {response_text}")
    if usage:
        total_tokens = getattr(usage, "total_tokens", None)
        input_tokens = getattr(usage, "total_input_tokens", None)
        output_tokens = getattr(usage, "total_output_tokens", None)
        print(f"Tokens: total={total_tokens} input={input_tokens} output={output_tokens}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
