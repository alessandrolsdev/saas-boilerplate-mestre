# Roteiro de Demonstração do Chatbot IA

## Pré-requisitos

- Backend com migrations aplicadas.
- Seed executado.
- Frontend apontando para `VITE_API_URL`.
- Para respostas reais do Gemini, configurar `AI_PROVIDER=gemini`, `GEMINI_API_KEY`, `GEMINI_MODEL` e `GEMINI_FALLBACK_MODEL`.

## Roteiro

1. Acesse `/beleza`.
2. Abra o widget da BeautyFlow.
3. Pergunte: `Quais planos a BeautyFlow oferece?`
4. Verifique a resposta com fontes da base BeautyFlow.
5. Use o card `Demo` e registre uma solicitação.
6. Use o card `Lead`, marque consentimento e registre o lead.
7. Faça login e acesse `/ai/dashboard`.
8. Confirme métricas de conversas, leads e demonstrações.
9. Acesse `/ai/conversations` para ver histórico, fontes e ferramentas.
10. No `ProductSwitcher`, troque para FinanceFlow.
11. Pergunte no widget de `/financeiro`: `Como acompanho MRR?`
12. Confirme que a resposta usa a base FinanceFlow, não BeautyFlow.

## Perguntas Sugeridas

BeautyFlow:

- Quais planos a BeautyFlow oferece?
- Como funciona o agendamento online?
- Posso ver uma demonstração?

GymFlow:

- Quais recursos de check-in existem?
- Quanto custa o plano Studio?
- Quero falar com um especialista.

FinanceFlow:

- Como acompanho MRR?
- Quais planos existem?
- Agendar uma demonstração.

## Comportamento Esperado Sem Chave Gemini

Sem `GEMINI_API_KEY`, o backend usa modo demo local e responde apenas com os trechos recuperados. Isso permite demonstrar isolamento multitenant, fontes, conversas e ferramentas sem expor segredo.

Para validar uma chave real manualmente:

```bash
cd backend
python scripts/test_gemini_connection.py
```
