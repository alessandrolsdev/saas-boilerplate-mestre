# Deploy do Chatbot IA

## Variáveis Backend

```env
PROJECT_NAME=SaaS Mestre
API_V1_STR=/api/v1
DATABASE_URL=sqlite:///./sql_app.db
SECRET_KEY=troque-por-uma-chave-forte
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
BACKEND_CORS_ORIGINS=https://seu-frontend.com
AI_PROVIDER=gemini
GEMINI_API_KEY=<sua-chave-gemini>
GEMINI_MODEL=gemini-3.5-flash
GEMINI_FALLBACK_MODEL=gemini-3.1-flash-lite
CHAT_MESSAGE_MAX_CHARS=2000
CHAT_RATE_LIMIT_WINDOW_SECONDS=60
CHAT_RATE_LIMIT_MAX_MESSAGES=20
```

## Variáveis Frontend

```env
VITE_API_URL=https://sua-api.com/api/v1
```

Nunca exponha `GEMINI_API_KEY` no frontend.

## Execução Local

Backend:

```bash
cd backend
pip install -r requirements.txt
alembic upgrade head
python seed.py
uvicorn main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## Docker Compose

O `docker-compose.yml` não define mais segredo padrão. Antes de subir:

```bash
cp .env.example .env
# edite SECRET_KEY e GEMINI_API_KEY quando quiser respostas reais do Gemini
docker compose build
docker compose up
```

## Validações Recomendadas

- `backend`: `pytest`
- `backend`: `alembic upgrade head`
- `backend`: `uvicorn main:app --host 0.0.0.0 --port 8000`
- `backend`: `python scripts/test_gemini_connection.py` quando houver `GEMINI_API_KEY`
- `frontend`: `npm run lint`
- `frontend`: `npm test`
- `frontend`: `npm run build`
- `docker`: `docker compose build`
- `docker`: `docker compose up`

## Limitações de Deploy

- SQLite é adequado para demonstração local; produção deve usar PostgreSQL.
- O rate limit atual é em memória e não é compartilhado entre múltiplas réplicas.
- A autorização por `organization_members` está pronta, mas as organizações demo ficam acessíveis a usuários autenticados enquanto não houver membros cadastrados.
- O Free Tier da Gemini Developer API pode aplicar limites de quota e retenção curta de interações; em alta demanda o backend tenta o fallback uma vez e retorna mensagem amigável se ambos falharem.
