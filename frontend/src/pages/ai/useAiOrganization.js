import { useEffect, useState } from 'react'

const STORAGE_KEY = 'aiOrganizationSlug'

export function getStoredAiOrganization() {
    return localStorage.getItem(STORAGE_KEY) || 'financeflow'
}

export function setStoredAiOrganization(slug) {
    localStorage.setItem(STORAGE_KEY, slug)
    window.dispatchEvent(new CustomEvent('ai-organization-change', { detail: slug }))
}

export function useAiOrganization() {
    const [organizationSlug, setOrganizationSlug] = useState(getStoredAiOrganization)

    useEffect(() => {
        const handleChange = (event) => setOrganizationSlug(event.detail || getStoredAiOrganization())
        window.addEventListener('ai-organization-change', handleChange)
        window.addEventListener('storage', handleChange)
        return () => {
            window.removeEventListener('ai-organization-change', handleChange)
            window.removeEventListener('storage', handleChange)
        }
    }, [])

    return organizationSlug
}
