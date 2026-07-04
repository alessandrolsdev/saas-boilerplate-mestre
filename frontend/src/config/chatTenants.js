function normalizeQuestion(value) {
    return value
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[?.!,;:]+$/g, '')
}

function answer(question, response, sources = []) {
    return {
        question,
        answer: response,
        sources: sources.length ? sources : [{ title: 'Resposta pronta', content: 'Atalho respondido localmente sem acionar o provedor de IA.' }],
    }
}

export const chatTenants = {
    saasmestre: {
        slug: 'saasmestre',
        product: 'SaaS Mestre',
        assistantName: 'Nexus',
        color: '#7C3AED',
        route: '/',
        welcomeMessage: 'Sou o Nexus do SaaS Mestre. Posso comparar produtos, explicar o teste grátis e indicar o melhor vertical para sua operação.',
        suggestedQuestions: [
            'Qual produto combina com meu negócio?',
            'O que existe no teste grátis?',
            'Quais dados aparecem no dashboard?',
        ],
        preparedAnswers: [
            answer('Qual produto combina com meu negócio?', 'Se você vende serviços recorrentes, comece pelo FinanceFlow. Se opera salão ou spa, use BeautyFlow. Para academia, use GymFlow. Para advocacia, obras ou delivery, os modelos LexFlow, TerraForce e BellaPizza mostram como adaptar o mesmo núcleo para cada nicho.'),
            answer('O que existe no teste grátis?', 'O teste grátis permite navegar pelas landing pages, entrar no dashboard com dados demonstrativos, conversar com os assistentes e validar o fluxo de clientes, cobranças, agenda, check-ins e métricas sem cartão de crédito.'),
            answer('Quais dados aparecem no dashboard?', 'Os dashboards mostram indicadores operacionais prontos para demo: MRR, receita, clientes ativos, cobranças, agenda do dia, serviços mais vendidos, check-ins, planos e alertas de vencimento.'),
        ],
    },
    beautyflow: {
        slug: 'beautyflow',
        product: 'BeautyFlow',
        assistantName: 'Bella',
        color: '#E11D48',
        route: '/beleza',
        welcomeMessage: 'Olá, eu sou a Bella da BeautyFlow. Respondo sobre agenda, equipe, planos, relatórios e implantação com uma visão prática para salões e spas.',
        suggestedQuestions: [
            'Quais planos a BeautyFlow oferece?',
            'Como funciona o agendamento online?',
            'Posso ver uma demonstração?',
        ],
        preparedAnswers: [
            answer('Quais planos a BeautyFlow oferece?', 'A BeautyFlow tem três planos demonstrativos: Autônomo por R$ 49/mês para 1 profissional, Salão Growth por R$ 129/mês para até 5 profissionais e Empire por R$ 299/mês para operação ilimitada com app personalizado, API aberta e gerente de contas.'),
            answer('Como funciona o agendamento online?', 'A cliente agenda direto pelo app ou página do salão, escolhe profissional e horário disponível, recebe lembretes automáticos e a equipe acompanha tudo em uma agenda única. O objetivo é reduzir faltas e manter a operação previsível.'),
            answer('Posso ver uma demonstração?', 'Sim. Para demonstração rápida, abra o dashboard de beleza com o acesso de teste e veja agenda, receita do dia, serviços mais vendidos e clientes ativos. Se quiser falar com alguém, use o atalho Demo no chat.'),
        ],
        adminSuggestedQuestions: [
            'Resumo do salão hoje',
            'Qual serviço está puxando receita?',
            'O que merece atenção?',
        ],
        adminPreparedAnswers: [
            answer('Resumo do salão hoje', 'Hoje o mock do BeautyFlow mostra 12 agendamentos, R$ 1,2k de receita no dia, R$ 8,9k na semana e 247 clientes ativos. A agenda já tem horários confirmados às 09:00, 10:30 e 14:00, com um atendimento pendente às 11:00.'),
            answer('Qual serviço está puxando receita?', 'Coloração lidera em receita entre os serviços destacados, com R$ 3.750 em 15 agendamentos. Corte + Escova aparece com 34 agendamentos e R$ 3.400, bom volume para campanhas de recorrência.'),
            answer('O que merece atenção?', 'O ponto de atenção é o atendimento pendente de Coloração às 11:00. Confirmar esse horário evita perda de agenda e protege a receita do dia.'),
        ],
    },
    gymflow: {
        slug: 'gymflow',
        product: 'GymFlow',
        assistantName: 'Coach',
        color: '#F97316',
        route: '/academia',
        welcomeMessage: 'Eu sou o Coach da GymFlow. Respondo direto sobre membros, check-ins, planos, receita e operação de academias.',
        suggestedQuestions: [
            'Quais recursos de check-in existem?',
            'Quanto custa o plano Studio?',
            'Quero falar com um especialista.',
        ],
        preparedAnswers: [
            answer('Quais recursos de check-in existem?', 'A GymFlow trabalha com controle de acesso por QR Code, biometria ou reconhecimento facial, além de histórico de frequência e relatórios de pico para entender horários de maior movimento.'),
            answer('Quanto custa o plano Studio?', 'O plano Studio custa R$ 399/mês no conteúdo demonstrativo. Ele atende até 800 alunos e inclui biometria ou facial, gestão financeira e CRM de vendas.'),
            answer('Quero falar com um especialista.', 'Certo. Use o atalho Humano no chat para registrar o motivo e o contato preferido. A solicitação fica marcada para a equipe comercial responder.'),
        ],
        adminSuggestedQuestions: [
            'Resumo da academia agora',
            'Qual plano performa melhor?',
            'O que precisa de ação?',
        ],
        adminPreparedAnswers: [
            answer('Resumo da academia agora', 'O mock do GymFlow mostra 342 membros ativos, 87 check-ins hoje, R$ 48,5k de receita mensal e 12 planos vencendo nos próximos 7 dias. O pico informado é às 18h.'),
            answer('Qual plano performa melhor?', 'Premium é o melhor plano no recorte atual: 156 membros ativos e R$ 28,1k de receita. VIP tem menor base, 52 membros, mas mantém ticket maior e merece campanha de upgrade.'),
            answer('O que precisa de ação?', 'Os 12 planos vencendo nos próximos 7 dias são prioridade. Um fluxo de cobrança e retenção pode reduzir inadimplência antes do vencimento.'),
        ],
    },
    financeflow: {
        slug: 'financeflow',
        product: 'FinanceFlow',
        assistantName: 'Mestre',
        color: '#2563EB',
        route: '/financeiro',
        welcomeMessage: 'Olá, eu sou o Mestre da FinanceFlow. Explico MRR, clientes, cobranças, planos e métricas SaaS com foco em decisão financeira.',
        suggestedQuestions: [
            'Como acompanho MRR?',
            'Quais planos existem?',
            'Agendar uma demonstração.',
        ],
        preparedAnswers: [
            answer('Como acompanho MRR?', 'O MRR aparece no dashboard com evolução mensal, clientes ativos, ticket médio, cobranças pagas e pendentes. A ideia é enxergar receita recorrente, risco de churn e oportunidades de expansão no mesmo painel.'),
            answer('Quais planos existem?', 'Os planos demonstrativos são Starter por R$ 97/mês para até 50 clientes, Professional por R$ 197/mês para até 200 clientes e Enterprise por R$ 497/mês com clientes e MRR ilimitados.'),
            answer('Agendar uma demonstração.', 'Você pode usar o atalho Demo no chat para registrar uma solicitação. O sistema guarda o pedido como pendente e não confirma horário automaticamente.'),
        ],
        adminSuggestedQuestions: [
            'Resumo financeiro atual',
            'Quais clientes puxam MRR?',
            'Onde há risco de cobrança?',
        ],
        adminPreparedAnswers: [
            answer('Resumo financeiro atual', 'O mock financeiro mostra MRR de R$ 24,9k, crescimento de 12,5% no mês, R$ 67,3k de receita total, 124 clientes ativos em uma base de 142 e ticket médio de R$ 175.'),
            answer('Quais clientes puxam MRR?', 'Consulting Group lidera em MRR com R$ 1.200 e LTV estimado de R$ 28,8k. Tech Solutions vem forte com R$ 890 de MRR e R$ 21,4k de LTV.'),
            answer('Onde há risco de cobrança?', 'Há 8 cobranças pendentes e uma cobrança atrasada destacada para Consulting Group. O melhor próximo passo é priorizar cobrança assistida para contas Enterprise e Professional.'),
        ],
    },
    lexflow: {
        slug: 'lexflow',
        product: 'LexFlow',
        assistantName: 'Lex',
        color: '#C5A059',
        route: '/advogado',
        welcomeMessage: 'Sou o Lex da LexFlow. Posso explicar automação jurídica, prazos, documentos, produtividade e implantação para escritórios.',
        suggestedQuestions: [
            'Como a LexFlow evita perda de prazos?',
            'O que a IA faz nos documentos?',
            'Serve para escritório pequeno?',
        ],
        preparedAnswers: [
            answer('Como a LexFlow evita perda de prazos?', 'A LexFlow centraliza processos, monitora publicações e destaca prazos críticos em uma rotina de alertas. A proposta é reduzir acompanhamento manual e dar visibilidade ao que precisa de ação.'),
            answer('O que a IA faz nos documentos?', 'A IA ajuda a organizar documentos, resumir peças, localizar informações recorrentes e apoiar a rotina administrativa. Ela não substitui revisão jurídica profissional.'),
            answer('Serve para escritório pequeno?', 'Sim. O posicionamento da landing atende desde bancas enxutas que querem eliminar planilhas até escritórios que precisam escalar acompanhamento de processos e tarefas.'),
        ],
    },
    terraforce: {
        slug: 'terraforce',
        product: 'TerraForce',
        assistantName: 'Force',
        color: '#FACC15',
        route: '/terraplanagem',
        welcomeMessage: 'Sou o Force da TerraForce. Respondo sobre frota, combustível, manutenção, obras e produtividade de máquinas.',
        suggestedQuestions: [
            'Como acompanho máquinas em obra?',
            'Como reduzir custo de diesel?',
            'A implantação é rápida?',
        ],
        preparedAnswers: [
            answer('Como acompanho máquinas em obra?', 'A TerraForce apresenta rastreio GPS em tempo real, cercas geográficas e histórico de rotas para acompanhar onde cada equipamento está e como ele opera em cada projeto.'),
            answer('Como reduzir custo de diesel?', 'O controle de combustível cruza abastecimentos, consumo por máquina e alertas de anomalia. A landing usa redução de até 15% como promessa demonstrativa de economia.'),
            answer('A implantação é rápida?', 'A landing comunica implantação em 24 horas e teste de 15 dias. Para produção real, prazo depende de frota, integrações e qualidade dos dados de operação.'),
        ],
    },
    bellapizza: {
        slug: 'bellapizza',
        product: 'BellaPizza',
        assistantName: 'Forno',
        color: '#EF4444',
        route: '/pizzaria',
        welcomeMessage: 'Sou o Forno da BellaPizza. Posso falar de cardápio, delivery, promoções e pedidos demonstrativos.',
        suggestedQuestions: [
            'Quais sabores aparecem no cardápio?',
            'Tem delivery grátis?',
            'Qual cupom está ativo?',
        ],
        preparedAnswers: [
            answer('Quais sabores aparecem no cardápio?', 'O cardápio destacado traz Margherita, Calabresa, Quatro Queijos, Portuguesa, Frango Catupiry e Pepperoni, além da chamada para ver o cardápio completo.'),
            answer('Tem delivery grátis?', 'Sim. A landing informa delivery grátis para pedidos acima de R$ 60.'),
            answer('Qual cupom está ativo?', 'O cupom exibido na landing é PIZZA2025. Ele faz parte da demonstração da LP.'),
        ],
    },
}

export function getPreparedAnswer(tenant, question, context = 'public') {
    if (!tenant || !question) return null
    const normalizedQuestion = normalizeQuestion(question)
    const pools = context === 'admin'
        ? [...(tenant.adminPreparedAnswers || []), ...(tenant.preparedAnswers || [])]
        : tenant.preparedAnswers || []
    return pools.find((item) => normalizeQuestion(item.question) === normalizedQuestion) || null
}

export function getSuggestedQuestions(tenant, context = 'public') {
    if (!tenant) return []
    if (context === 'admin' && tenant.adminSuggestedQuestions?.length) {
        return tenant.adminSuggestedQuestions
    }
    return tenant.suggestedQuestions || []
}

export const chatTenantList = Object.values(chatTenants)
