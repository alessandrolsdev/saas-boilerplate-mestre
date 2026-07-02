from app.crud import crud_ai_chat


def test_chat_stream_validates_payload(client):
    response = client.post(
        "/api/v1/chat/stream",
        json={"organization_slug": "beautyflow", "message": ""},
    )

    assert response.status_code == 422


def test_chat_stream_returns_no_knowledge_message(client):
    response = client.post(
        "/api/v1/chat/stream",
        json={"organization_slug": "beautyflow", "message": "Qual é a integração com satélite?"},
    )

    assert response.status_code == 200
    assert "Não encontrei essa informação na base da empresa" in response.text


def test_chat_stream_creates_conversation_and_message(client, db_session):
    response = client.post(
        "/api/v1/chat/stream",
        json={"organization_slug": "financeflow", "message": "Quais planos existem?"},
    )

    assert response.status_code == 200
    organization = crud_ai_chat.get_organization_by_slug(db_session, "financeflow")
    conversations = crud_ai_chat.list_conversations(db_session, organization.id)
    assert len(conversations) == 1
    assert "event: sources" in response.text


def test_admin_ai_routes_require_authentication(client):
    response = client.get("/api/v1/ai/dashboard?organization_slug=financeflow")

    assert response.status_code == 401
