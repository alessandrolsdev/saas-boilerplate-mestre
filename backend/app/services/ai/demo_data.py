"""Dados demonstrativos versionados para as bases de conhecimento do chatbot."""

from sqlalchemy.orm import Session

from app.crud import crud_ai_chat

DEMO_KNOWLEDGE_VERSION = "2026-07-02"


DEMO_ORGANIZATIONS = [
    {
        "name": "BeautyFlow",
        "slug": "beautyflow",
        "product_type": "beauty",
        "assistant_name": "Bella",
        "assistant_tone": "Elegante, objetiva e consultiva para donos de salões e spas.",
        "welcome_message": "Olá, eu sou a Bella da BeautyFlow. Posso explicar agenda, equipe, relatórios, planos ou registrar uma demonstração.",
        "primary_color": "#E11D48",
        "sections": [
            {
                "section_key": "overview",
                "title": "Visão geral",
                "content": "A BeautyFlow é uma plataforma demonstrativa para gestão de salões de beleza e spas. A landing page apresenta agendamento online, gestão de profissionais e análise de desempenho em uma experiência premium e intuitiva. Conteúdo demonstrativo baseado na landing page.",
                "keywords": "salão spa beleza gestão agenda profissionais desempenho",
            },
            {
                "section_key": "features",
                "title": "Funcionalidades",
                "content": "Funcionalidades citadas: agendamento online direto pelo app, lembretes automáticos, gestão de equipe, controle de agenda, comissões, desempenho em tempo real e relatórios de serviços rentáveis, horários de pico e fidelização de clientes.",
                "keywords": "agendamento lembretes equipe comissões relatórios fidelização",
            },
            {
                "section_key": "benefits",
                "title": "Benefícios",
                "content": "Benefícios citados: gerenciar o salão de qualquer dispositivo, notificações em tempo real, modo offline e backup automático na nuvem. A landing também promete redução de no-show com lembretes automáticos; trate essa afirmação como demonstrativa.",
                "keywords": "benefícios notificações offline backup no-show",
            },
            {
                "section_key": "pricing",
                "title": "Planos e preços",
                "content": "Planos exibidos na landing: Autônomo por R$ 49/mês com 1 profissional, agendamento online, lembretes por e-mail e relatórios básicos; Salão Growth por R$ 129/mês com até 5 profissionais, lembretes WhatsApp, gestão financeira e taxa zero em pagamentos; Empire por R$ 299/mês com ilimitado, app personalizado, API aberta e gerente de contas VIP. Conteúdo demonstrativo.",
                "keywords": "preços planos autônomo growth empire 49 129 299",
            },
            {
                "section_key": "deployment",
                "title": "Implantação",
                "content": "A landing informa teste grátis por 14 dias, sem cartão de crédito, suporte VIP em português e acesso 24/7 de qualquer dispositivo. Não há detalhes técnicos de migração ou implantação além desses pontos.",
                "keywords": "implantação teste grátis suporte cartão dispositivo",
            },
            {
                "section_key": "support",
                "title": "Atendimento",
                "content": "A landing cita suporte VIP em português. Quando o usuário pedir contato humano, registre uma solicitação de atendimento em vez de prometer retorno imediato.",
                "keywords": "atendimento suporte humano português",
            },
            {
                "section_key": "faq",
                "title": "Perguntas frequentes",
                "content": "Perguntas úteis para esta base: a BeautyFlow possui agendamento online? Sim, essa funcionalidade aparece na landing. Há gestão de equipe? Sim, com agenda, comissões e desempenho. Há preços? Sim, Autônomo, Salão Growth e Empire aparecem na landing. Conteúdo demonstrativo.",
                "keywords": "faq perguntas agendamento equipe preços",
            },
            {
                "section_key": "demo_request",
                "title": "Solicitação de demonstração",
                "content": "A landing possui chamadas para Agendar Demo e Começar Agora Grátis. Uma solicitação de demonstração deve ser registrada como pedido pendente, nunca como horário confirmado.",
                "keywords": "demonstração demo agendar solicitação",
            },
        ],
    },
    {
        "name": "GymFlow",
        "slug": "gymflow",
        "product_type": "gym",
        "assistant_name": "Coach",
        "assistant_tone": "Direto, energético e focado em operação de academias.",
        "welcome_message": "Eu sou o Coach da GymFlow. Posso explicar gestão de membros, check-ins, planos ou registrar uma demonstração.",
        "primary_color": "#F97316",
        "sections": [
            {
                "section_key": "overview",
                "title": "Visão geral",
                "content": "A GymFlow é uma demonstração para gestão de academias. A landing usa o nome GymMaster e apresenta gestão completa de membros, check-in inteligente e análise de performance para academias em crescimento. Conteúdo demonstrativo baseado na landing page.",
                "keywords": "academia gym gestão membros check-in performance",
            },
            {
                "section_key": "features",
                "title": "Funcionalidades",
                "content": "Funcionalidades citadas: cadastro completo de membros com foto, plano, histórico de pagamentos e acompanhamento de performance; check-in por QR Code, biometria ou reconhecimento facial; relatórios de horários de pico, retenção de membros e previsão de receita com IA.",
                "keywords": "membros check-in qr biometria facial relatórios retenção receita",
            },
            {
                "section_key": "benefits",
                "title": "Benefícios",
                "content": "A landing enfatiza entrada rápida, controle de frequência, gestão financeira, CRM de vendas, múltiplas unidades e API completa nos planos superiores. Métricas como 15K+ membros e 500+ academias são demonstrativas.",
                "keywords": "benefícios frequência financeiro crm unidades api",
            },
            {
                "section_key": "pricing",
                "title": "Planos e preços",
                "content": "Planos exibidos na landing: Box por R$ 199/mês com até 200 alunos, app do aluno, controle de acesso QR e suporte por email; Studio por R$ 399/mês com até 800 alunos, biometria/facial, gestão financeira e CRM de vendas; Network por R$ 899/mês com ilimitado, múltiplas unidades, API completa e gerente dedicado. Conteúdo demonstrativo.",
                "keywords": "preços planos box studio network 199 399 899 alunos",
            },
            {
                "section_key": "deployment",
                "title": "Implantação",
                "content": "A landing informa 14 dias grátis, sem cartão e suporte 24/7. Não há promessa de implantação técnica automatizada; trate qualquer prazo como solicitação a validar com a equipe.",
                "keywords": "implantação teste grátis suporte 24/7 cartão",
            },
            {
                "section_key": "support",
                "title": "Atendimento",
                "content": "A seção de contato cita Comercial em vendas@gymmaster.com e Suporte 24/7 em suporte@gymmaster.com. O chatbot deve registrar pedido de atendimento quando o visitante quiser falar com especialista.",
                "keywords": "contato comercial suporte especialista vendas email",
            },
            {
                "section_key": "faq",
                "title": "Perguntas frequentes",
                "content": "Perguntas úteis: há check-in inteligente? Sim, a landing cita QR Code, biometria ou reconhecimento facial. Há gestão de pagamentos? Sim, histórico de pagamentos e gestão financeira aparecem no conteúdo. Há planos? Sim, Box, Studio e Network.",
                "keywords": "faq perguntas check-in pagamentos planos",
            },
            {
                "section_key": "demo_request",
                "title": "Solicitação de demonstração",
                "content": "A landing possui chamadas Ver Demo e Começar Agora. Solicitações de demonstração devem ser registradas como pedido pendente, sem confirmar horário automaticamente.",
                "keywords": "demo demonstração solicitação horário",
            },
        ],
    },
    {
        "name": "FinanceFlow",
        "slug": "financeflow",
        "product_type": "finance",
        "assistant_name": "Mestre",
        "assistant_tone": "Consultivo, preciso e focado em métricas SaaS e receita recorrente.",
        "welcome_message": "Olá, eu sou o Mestre da FinanceFlow. Posso explicar MRR, clientes, cobranças, planos ou registrar uma demonstração.",
        "primary_color": "#2563EB",
        "sections": [
            {
                "section_key": "overview",
                "title": "Visão geral",
                "content": "A FinanceFlow é uma plataforma demonstrativa para gestão de receita recorrente. A landing apresenta controle de MRR, gestão de clientes, cobranças e métricas SaaS em tempo real.",
                "keywords": "financeiro mrr receita recorrente clientes cobranças saas",
            },
            {
                "section_key": "features",
                "title": "Funcionalidades",
                "content": "Funcionalidades citadas: acompanhamento de MRR em tempo real, gráficos e previsões de crescimento, base de clientes com histórico de pagamentos, LTV, churn e segmentação, cobranças automatizadas, retry inteligente, múltiplos meios de pagamento, dashboards analíticos, relatórios financeiros e notificações inteligentes.",
                "keywords": "mrr ltv churn cobranças retry dashboard relatórios notificações",
            },
            {
                "section_key": "benefits",
                "title": "Benefícios",
                "content": "Benefícios citados: visibilidade da receita, automação de cobranças e relatórios, controle de churn e alertas de pagamentos vencidos, cartões recusados e oportunidades de upsell. Depoimentos e percentuais da landing são demonstrativos.",
                "keywords": "benefícios automação churn upsell pagamentos receita",
            },
            {
                "section_key": "pricing",
                "title": "Planos e preços",
                "content": "Planos exibidos na landing: Starter por R$ 97/mês para até 50 clientes e MRR até R$ 10k; Professional por R$ 197/mês para até 200 clientes e MRR até R$ 50k; Enterprise por R$ 497/mês com clientes e MRR ilimitados. Todos citam cobranças ilimitadas, relatórios completos e suporte prioritário. Conteúdo demonstrativo.",
                "keywords": "preços planos starter professional enterprise 97 197 497 mrr clientes",
            },
            {
                "section_key": "deployment",
                "title": "Implantação",
                "content": "A landing informa Começar Gratuitamente, Agendar Demo, sem cartão de crédito e dados seguros. Não há especificação de migração contábil ou onboarding técnico.",
                "keywords": "implantação começar demo cartão segurança",
            },
            {
                "section_key": "support",
                "title": "Atendimento",
                "content": "A landing oferece chamadas para Agendar Demo e Começar Gratuitamente. Quando o visitante pedir ajuda, registre atendimento humano ou demonstração conforme a intenção.",
                "keywords": "atendimento suporte demo ajuda",
            },
            {
                "section_key": "faq",
                "title": "Perguntas frequentes",
                "content": "Perguntas úteis: o FinanceFlow acompanha MRR? Sim. Há cobrança automatizada? Sim. Há relatórios financeiros? Sim, a landing cita DRE, fluxo de caixa e aging de recebíveis. Há planos? Sim, Starter, Professional e Enterprise.",
                "keywords": "faq mrr cobrança relatórios dre fluxo caixa planos",
            },
            {
                "section_key": "demo_request",
                "title": "Solicitação de demonstração",
                "content": "A landing possui chamadas para Agendar Demo. O chatbot pode registrar uma solicitação de demonstração, mas nunca deve afirmar que o horário está confirmado.",
                "keywords": "demo demonstração solicitação agenda",
            },
        ],
    },
    {
        "name": "SaaS Mestre",
        "slug": "saasmestre",
        "product_type": "platform",
        "assistant_name": "Nexus",
        "assistant_tone": "Consultivo, objetivo e focado em escolher o vertical SaaS correto.",
        "welcome_message": "Sou o Nexus do SaaS Mestre. Posso comparar produtos, explicar o teste grátis e orientar a escolha do vertical.",
        "primary_color": "#7C3AED",
        "sections": [
            {
                "section_key": "overview",
                "title": "Visão geral",
                "content": "O SaaS Mestre é uma plataforma demonstrativa para criar verticais SaaS com landing pages, dashboards, autenticação, dados mockados e automações de atendimento. A home compara a solução com planilhas e destaca agendamento online, lembretes, dashboard em tempo real, mobile, backup, suporte e relatórios com IA.",
                "keywords": "saas mestre plataforma verticais dashboard landing automação ia planilhas",
            },
            {
                "section_key": "products",
                "title": "Produtos verticais",
                "content": "Os verticais demonstrados incluem BeautyFlow para salões e spas, GymFlow para academias, FinanceFlow para receita recorrente, LexFlow para escritórios jurídicos, TerraForce para obras e BellaPizza para delivery. Todos usam o mesmo núcleo de experiência com tema, dados e assistente adaptados ao nicho.",
                "keywords": "beautyflow gymflow financeflow lexflow terraforce bellapizza nichos",
            },
            {
                "section_key": "dashboard",
                "title": "Dados de dashboard",
                "content": "Os dashboards demonstrativos exibem métricas de operação como MRR, receita total, clientes ativos, cobranças pendentes, agenda do dia, serviços mais vendidos, check-ins, planos e vencimentos. Os dados são mockados para facilitar demonstrações e testes locais.",
                "keywords": "dashboard mrr receita clientes agenda check-ins mock dados",
            },
        ],
    },
    {
        "name": "LexFlow",
        "slug": "lexflow",
        "product_type": "legal",
        "assistant_name": "Lex",
        "assistant_tone": "Profissional, preciso e cuidadoso com limites jurídicos.",
        "welcome_message": "Sou o Lex da LexFlow. Posso explicar automação jurídica, prazos, documentos e produtividade.",
        "primary_color": "#C5A059",
        "sections": [
            {
                "section_key": "overview",
                "title": "Visão geral",
                "content": "A LexFlow é uma landing demonstrativa para escritórios jurídicos. O posicionamento enfatiza redução de tarefas administrativas, gestão de processos, organização documental, alertas e dashboards executivos para bancas que querem operar com mais previsibilidade.",
                "keywords": "jurídico advocacia escritório processos prazos documentos dashboard",
            },
            {
                "section_key": "features",
                "title": "Funcionalidades",
                "content": "Funcionalidades citadas: intimações automáticas, gestão documental com IA, busca de informações, alertas, agenda de prazos, organização de processos e indicadores de produtividade. A IA apoia a rotina operacional e não substitui revisão jurídica profissional.",
                "keywords": "intimações automáticas documentos ia busca alertas prazos produtividade",
            },
            {
                "section_key": "trial",
                "title": "Teste e implantação",
                "content": "A chamada final informa teste de 14 dias grátis, sem cartão de crédito, cancelamento livre e suporte em português. Promessas de resultado devem ser tratadas como conteúdo demonstrativo da landing.",
                "keywords": "teste grátis suporte português cartão implantação",
            },
        ],
    },
    {
        "name": "TerraForce",
        "slug": "terraforce",
        "product_type": "construction",
        "assistant_name": "Force",
        "assistant_tone": "Direto, operacional e orientado a custo de obra.",
        "welcome_message": "Sou o Force da TerraForce. Posso explicar frota, combustível, manutenção e produtividade de máquinas.",
        "primary_color": "#FACC15",
        "sections": [
            {
                "section_key": "overview",
                "title": "Visão geral",
                "content": "A TerraForce é uma landing demonstrativa para terraplanagem e construção. A proposta é acompanhar equipamentos, obras, custos e produtividade com uma linguagem industrial e foco em decisão operacional.",
                "keywords": "terraplanagem construção frota máquinas obras produtividade",
            },
            {
                "section_key": "features",
                "title": "Funcionalidades",
                "content": "Funcionalidades citadas: rastreio GPS em tempo real, cercas geográficas, histórico de rotas, controle de combustível, consumo por máquina, alertas de anomalia e manutenção preventiva. A landing comunica redução de até 15% no custo de diesel como promessa demonstrativa.",
                "keywords": "gps cerca geográfica rotas combustível diesel manutenção preventiva",
            },
            {
                "section_key": "deployment",
                "title": "Implantação",
                "content": "A CTA informa 15 dias grátis, sem cartão e implantação em 24 horas. Em um uso real, prazo e esforço dependem da frota, conectividade, integrações e qualidade dos dados de equipamentos.",
                "keywords": "implantação 24 horas teste grátis frota integrações",
            },
        ],
    },
    {
        "name": "BellaPizza",
        "slug": "bellapizza",
        "product_type": "food",
        "assistant_name": "Forno",
        "assistant_tone": "Ágil, simpático e focado em pedido, cardápio e delivery.",
        "welcome_message": "Sou o Forno da BellaPizza. Posso explicar cardápio, delivery, promoções e pedidos demonstrativos.",
        "primary_color": "#EF4444",
        "sections": [
            {
                "section_key": "overview",
                "title": "Visão geral",
                "content": "A BellaPizza é uma landing demonstrativa para pizzarias e delivery. A página destaca cardápio, pedido online, telefone, endereço, delivery e chamada para cadastro ou pedido.",
                "keywords": "pizzaria delivery pedido online cardápio telefone endereço",
            },
            {
                "section_key": "menu",
                "title": "Cardápio",
                "content": "Sabores exibidos: Margherita, Calabresa, Quatro Queijos, Portuguesa, Frango Catupiry e Pepperoni. A landing também informa mais de 30 sabores disponíveis no cardápio completo.",
                "keywords": "margherita calabresa quatro queijos portuguesa frango catupiry pepperoni",
            },
            {
                "section_key": "delivery",
                "title": "Delivery e promoção",
                "content": "A seção de contato informa delivery grátis para pedidos acima de R$ 60 e cupom PIZZA2025. Também exibe telefone (11) 9 8765-4321 e endereço Rua das Pizzas, 123 como dados demonstrativos.",
                "keywords": "delivery grátis 60 cupom pizza2025 telefone endereço",
            },
        ],
    },
]


def seed_demo_knowledge(db: Session) -> None:
    """Cria ou atualiza as organizações e seções demonstrativas de forma idempotente."""
    for organization_payload in DEMO_ORGANIZATIONS:
        sections = organization_payload["sections"]
        organization_data = {
            key: value for key, value in organization_payload.items() if key != "sections"
        }
        organization = crud_ai_chat.upsert_organization(db, organization_data)
        document = crud_ai_chat.upsert_knowledge_document(
            db,
            organization.id,
            title=f"Base demonstrativa {organization.name} ({DEMO_KNOWLEDGE_VERSION})",
            slug="landing-base",
            status="published",
        )
        crud_ai_chat.replace_knowledge_sections(db, organization.id, document.id, sections)
