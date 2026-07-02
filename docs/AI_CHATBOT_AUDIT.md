# Auditoria Inicial do Chatbot IA Multitenant

Data: 2026-07-02

## Escopo Auditado

- `README.md`
- `frontend/src/App.jsx`
- `frontend/src/components/layout/MainLayout.jsx`
- `frontend/src/components/layout/ProductSwitcher.jsx`
- `frontend/src/stores/useAuth.js`
- `frontend/src/services/api.js`
- Modelos, schemas, CRUDs e endpoints FastAPI existentes
- Landing pages `BeautySalonLP`, `GymLP` e `FinancialLP`
- Migrations Alembic e configuração Docker

## Problemas Encontrados

- O frontend fixava `http://127.0.0.1:8000/api/v1` em `services/api.js`, impedindo configuração por ambiente.
- As rotas internas dentro de `MainLayout` não validavam autenticação no roteamento do frontend.
- O backend tinha CORS hardcoded em `main.py`, sem `BACKEND_CORS_ORIGINS`.
- `docker-compose.yml` continha um `SECRET_KEY` placeholder inseguro para produção.
- `Settings` exigia variáveis sem `.env.example`, dificultando execução local reproduzível.
- A migration inicial usava `server_default=now()`, que falhava em SQLite.
- A migration inicial não cobria todos os modelos já existentes de beleza e academia; o projeto compensava isso com `Base.metadata.create_all`.
- `seed.py` usava `app.db.base_class.Base`, deixando modelos relacionados fora do registry SQLAlchemy.
- Não havia pasta `backend/tests` nem runner de testes frontend configurado.
- O repositório tinha lint configurado com regras incompatíveis com vários arquivos existentes, gerando dezenas de erros antes desta feature.

## Conteúdo Reaproveitável para Conhecimento

- BeautyFlow: visão geral, agendamento online, gestão de equipe, relatórios, benefícios, planos e preços.
- GymFlow/GymMaster: gestão de membros, check-in inteligente, performance, contato, planos e preços.
- FinanceFlow: MRR, clientes, cobranças automatizadas, dashboards, relatórios, notificações, planos e preços.

## Correções Aplicadas

- `VITE_API_URL` no frontend.
- `BACKEND_CORS_ORIGINS`, `AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_MODEL` e `GEMINI_FALLBACK_MODEL` no backend.
- `.env.example` para raiz, backend e frontend.
- Remoção do secret inseguro do Docker Compose.
- `ProtectedRoute` para dashboards e painel de IA.
- Migration corrigida para SQLite/PostgreSQL com `CURRENT_TIMESTAMP`.
- Seed de IA idempotente e versionado.

## Limitações Mantidas

- `Base.metadata.create_all` ainda existe no startup para preservar compatibilidade local do projeto original.
- A autorização administrativa permite acesso a organizações demo quando não há membros cadastrados em `organization_members`.
- A primeira interação com Gemini usa streaming da Interactions API para detectar `function_call`; a resposta ao usuário segue por SSE.
