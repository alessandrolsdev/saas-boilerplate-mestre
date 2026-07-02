import api from './api'

export async function getAiOrganizations() {
    const { data } = await api.get('/ai/organizations')
    return data
}

export async function getAiDashboard(organizationSlug) {
    const { data } = await api.get('/ai/dashboard', {
        params: { organization_slug: organizationSlug },
    })
    return data
}

export async function getAiConversations(organizationSlug) {
    const { data } = await api.get('/ai/conversations', {
        params: { organization_slug: organizationSlug },
    })
    return data
}

export async function getAiConversation(organizationSlug, conversationId) {
    const { data } = await api.get(`/ai/conversations/${conversationId}`, {
        params: { organization_slug: organizationSlug },
    })
    return data
}

export async function getAiLeads(organizationSlug) {
    const { data } = await api.get('/ai/leads', {
        params: { organization_slug: organizationSlug },
    })
    return data
}

export async function getAiKnowledge(organizationSlug) {
    const { data } = await api.get('/ai/knowledge', {
        params: { organization_slug: organizationSlug },
    })
    return data
}

export async function updateAiKnowledgeSection(organizationSlug, sectionId, payload) {
    const { data } = await api.patch(`/ai/knowledge/sections/${sectionId}`, payload, {
        params: { organization_slug: organizationSlug },
    })
    return data
}

export async function updateAiDocumentStatus(organizationSlug, documentId, status) {
    const { data } = await api.patch(`/ai/knowledge/documents/${documentId}/status`, { status }, {
        params: { organization_slug: organizationSlug },
    })
    return data
}

export async function getAiSettings(organizationSlug) {
    const { data } = await api.get('/ai/settings', {
        params: { organization_slug: organizationSlug },
    })
    return data
}

export async function updateAiSettings(organizationSlug, payload) {
    const { data } = await api.patch('/ai/settings', payload, {
        params: { organization_slug: organizationSlug },
    })
    return data
}
