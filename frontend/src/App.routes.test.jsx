import { MemoryRouter } from 'react-router-dom'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { AnimatedRoutes } from './App'
import { useAuth } from '@/stores/useAuth'

vi.mock('./components/layout/MainLayout', async () => {
    const { Outlet } = await vi.importActual('react-router-dom')

    return {
        default: () => <Outlet />,
    }
})

vi.mock('./pages/gym/GymDashboard', () => ({
    default: () => <div>Gym dashboard route</div>,
}))

vi.mock('./pages/beauty/BeautyDashboard', () => ({
    default: () => <div>Beauty dashboard route</div>,
}))

vi.mock('./pages/finance/FinanceDashboard', () => ({
    default: () => <div>Finance dashboard route</div>,
}))

vi.mock('./pages/ai/AiDashboard', () => ({
    default: () => <div>AI dashboard route</div>,
}))

function renderAt(path) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <AnimatedRoutes />
        </MemoryRouter>,
    )
}

describe('AnimatedRoutes product roots', () => {
    beforeEach(() => {
        localStorage.clear()
        useAuth.setState({ token: 'token', user: null, isAuthenticated: true })
    })

    it.each([
        ['/gym', 'Gym dashboard route'],
        ['/beauty', 'Beauty dashboard route'],
        ['/finance', 'Finance dashboard route'],
        ['/ai', 'AI dashboard route'],
    ])('redirects %s to its dashboard instead of the public fallback', async (path, dashboardText) => {
        renderAt(path)

        expect(await screen.findByText(dashboardText)).toBeInTheDocument()
    })
})
