import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import ProtectedRoute from './ProtectedRoute'
import { useAuth } from '@/stores/useAuth'

function renderProtectedRoute() {
    return render(
        <MemoryRouter initialEntries={['/ai/dashboard']}>
            <Routes>
                <Route path="/login" element={<div>Login Page</div>} />
                <Route
                    path="/ai/dashboard"
                    element={(
                        <ProtectedRoute>
                            <div>Protected AI Dashboard</div>
                        </ProtectedRoute>
                    )}
                />
            </Routes>
        </MemoryRouter>,
    )
}

describe('ProtectedRoute', () => {
    beforeEach(() => {
        localStorage.clear()
        useAuth.setState({ token: null, user: null, isAuthenticated: false })
    })

    it('redirects unauthenticated users to login', () => {
        renderProtectedRoute()

        expect(screen.getByText('Login Page')).toBeInTheDocument()
    })

    it('renders children when authenticated', () => {
        useAuth.setState({ token: 'token', user: null, isAuthenticated: true })

        renderProtectedRoute()

        expect(screen.getByText('Protected AI Dashboard')).toBeInTheDocument()
    })
})
