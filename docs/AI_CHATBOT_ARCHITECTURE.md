# Arquitetura do Chatbot IA Multitenant

## Objetivo

Transformar o SaaS Mestre em uma demonstração profissional de chatbot empresarial com IA usando a stack existente: React/Vite, FastAPI, SQLAlchemy e SQLite/PostgreSQL.

## Componentes

## Backend

- `app/models/ai_chat.py`: organizações, membros, conhecimento, conversas, mensagens, leads, handoffs, demos e eventos.
- `app/schemas/ai_chat.py`: contratos Pydantic do endpoint público e painel administrativo.
- `app/crud/crud_ai_chat.py`: persistência do domínio de IA.
- `app/services/ai/retrieval.py`: busca textual por organização com PostgreSQL full-text search e fallback SQLite.
- `app/services/ai/claude_client.py`: integração isolada com `AsyncAnthropic`.
- `app/services/ai/tools.py`: `create_lead`, `request_human_support` e `schedule_demo`.
- `app/services/ai/orchestrator.py`: conversa, recuperação, ferramentas, modo demo local e SSE.
- `app/api/v1/endpoints/chat.py`: `POST /api/v1/chat/stream`.
- `app/api/v1/endpoints/ai_admin.py`: endpoints protegidos para painel administrativo.

## Frontend

- `components/chat/*`: widget, painel, mensagens, fontes e cards de ação.
- `services/chatApi.js`: consumo SSE via `fetch`.
- `config/chatTenants.js`: configuração de BeautyFlow, GymFlow e FinanceFlow.
- `pages/ai/*`: dashboard, conversas, leads, conhecimento e configurações.
- `components/auth/ProtectedRoute.jsx`: proteção das rotas administrativas.

## Fluxo de Dados

1. Landing page define o tenant pelo widget.
2. Widget envia `organization_slug`, `conversation_id` opcional e `message`.
3. Backend valida payload, tamanho e frequência.
4. Backend cria conversa quando necessário e persiste mensagem do visitante.
5. Recuperação busca somente seções publicadas da organização correta.
6. Orquestrador chama Claude quando `ANTHROPIC_API_KEY` e `CLAUDE_MODEL` existem.
7. Ferramentas são executadas apenas no backend.
8. Mensagem final, fontes e ferramentas são persistidas.
9. Resposta é transmitida por SSE.

## Decisões

- Não foram adicionados embeddings nem banco vetorial nesta fase.
- O modo demo local responde apenas com trechos recuperados quando Claude não está configurado.
- `create_lead` exige `consent=true` antes de persistir dados pessoais.
- `schedule_demo` registra pedido com status `requested`; não confirma agenda.

## Persistência

Migration: `backend/alembic/versions/b7a9d2c3e8f1_add_ai_chatbot_multitenant_tables.py`.

Tabelas novas:

- `organizations`
- `organization_members`
- `knowledge_documents`
- `knowledge_sections`
- `conversations`
- `messages`
- `leads`
- `handoff_requests`
- `demo_requests`
- `assistant_events`
