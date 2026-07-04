from app.crud import crud_ai_chat
from app.services.ai.retrieval import search_knowledge


def test_retrieval_is_isolated_by_organization(db_session):
    gym = crud_ai_chat.get_organization_by_slug(db_session, "gymflow")
    finance = crud_ai_chat.get_organization_by_slug(db_session, "financeflow")

    gym_results = search_knowledge(db_session, gym.id, "plano Studio R$ 399", limit=4)
    finance_results = search_knowledge(db_session, finance.id, "plano Studio R$ 399", limit=4)

    assert gym_results
    assert any("Studio" in result["content"] for result in gym_results)
    assert not any("Studio" in result["content"] for result in finance_results)


def test_retrieval_returns_four_most_relevant_sections(db_session):
    organization = crud_ai_chat.get_organization_by_slug(db_session, "financeflow")

    results = search_knowledge(db_session, organization.id, "MRR clientes cobranças relatórios planos", limit=4)

    assert len(results) == 4
    assert all({"section_key", "title", "content"}.issubset(result.keys()) for result in results)


def test_retrieval_includes_new_landing_chatbot_knowledge(db_session):
    organization = crud_ai_chat.get_organization_by_slug(db_session, "lexflow")

    results = search_knowledge(db_session, organization.id, "prazos documentos jurídicos", limit=4)

    assert results
    assert any("prazos" in result["content"].lower() for result in results)
