# SaaS Boilerplate Mestre

![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![Licença](https://img.shields.io/badge/licença-MIT-blue)

Base full stack para começar um SaaS: API em FastAPI, frontend em React e telas prontas para três nichos, no mesmo código.

**[Ver no ar](https://saas-boilerplate-mestre.vercel.app)**

## Estado atual

| Nicho | Telas |
|---|---|
| Finanças | Painel, clientes e cobranças |
| Academia | Painel, membros, planos, pagamentos e check-ins |
| Beleza | Painel, agenda, profissionais e serviços |

- A API tem rotas de autenticação, clientes, cobranças e painel. Academia e beleza têm modelos no banco, mas ainda não têm rotas próprias.
- Há landing pages para os três nichos e também para advocacia, construção e pizzaria.
- Login com JWT e tarefas agendadas com APScheduler.
- Ainda não há testes automatizados.

## Tecnologias

- **Frontend:** React 19, Vite 7, Tailwind CSS 4, React Router 7, TanStack Query, Zustand, React Hook Form e Zod
- **Backend:** FastAPI, SQLAlchemy 2, Alembic, python-jose, Passlib e APScheduler
- **Banco:** SQLite no Docker Compose; o driver de PostgreSQL já está instalado
- **Infraestrutura:** Docker Compose e Nginx

## Como rodar

```bash
git clone https://github.com/alessandrolsdev/saas-boilerplate-mestre.git
cd saas-boilerplate-mestre
```

### Configuração

O backend não inicia sem estas variáveis. Crie `backend/.env`:

```env
PROJECT_NAME=SaaS Mestre
SECRET_KEY=troque-por-uma-chave-longa
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
DATABASE_URL=sqlite:///./sql_app.db
```

### Com Docker

```bash
docker compose up -d --build
```

O `docker-compose.yml` define a própria `SECRET_KEY`, que vale sobre a do `.env`. Troque-a antes de publicar. Aqui o frontend abre em `http://localhost`.

### Sem Docker

Requer Python 3.10 ou superior e Node.js 20.19 ou superior.

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: .\venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn main:app --reload
```

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

A API sobe em `http://localhost:8000` e o frontend em `http://localhost:5173`.

## Estrutura

```text
├── backend/
│   ├── alembic/        # Migrações
│   ├── app/
│   │   ├── api/v1/     # Rotas
│   │   ├── automations/# Tarefas agendadas
│   │   ├── core/       # Configuração e segurança
│   │   ├── crud/
│   │   ├── models/
│   │   └── schemas/
│   └── main.py
├── frontend/src/
│   ├── components/
│   ├── pages/          # beauty, finance, gym e landing
│   ├── services/       # Chamadas à API
│   └── stores/
└── docker-compose.yml
```

## Licença

MIT. Consulte [LICENSE](LICENSE).
