export const chatTenants = {
    beautyflow: {
        slug: 'beautyflow',
        product: 'BeautyFlow',
        assistantName: 'Bella',
        color: '#E11D48',
        route: '/beleza',
        welcomeMessage: 'Olá, eu sou a Bella da BeautyFlow. Posso explicar agenda, equipe, relatórios, planos ou registrar uma demonstração.',
        suggestedQuestions: [
            'Quais planos a BeautyFlow oferece?',
            'Como funciona o agendamento online?',
            'Posso ver uma demonstração?',
        ],
    },
    gymflow: {
        slug: 'gymflow',
        product: 'GymFlow',
        assistantName: 'Coach',
        color: '#F97316',
        route: '/academia',
        welcomeMessage: 'Eu sou o Coach da GymFlow. Posso explicar gestão de membros, check-ins, planos ou registrar uma demonstração.',
        suggestedQuestions: [
            'Quais recursos de check-in existem?',
            'Quanto custa o plano Studio?',
            'Quero falar com um especialista.',
        ],
    },
    financeflow: {
        slug: 'financeflow',
        product: 'FinanceFlow',
        assistantName: 'Mestre',
        color: '#2563EB',
        route: '/financeiro',
        welcomeMessage: 'Olá, eu sou o Mestre da FinanceFlow. Posso explicar MRR, clientes, cobranças, planos ou registrar uma demonstração.',
        suggestedQuestions: [
            'Como acompanho MRR?',
            'Quais planos existem?',
            'Agendar uma demonstração.',
        ],
    },
}

export const chatTenantList = Object.values(chatTenants)
