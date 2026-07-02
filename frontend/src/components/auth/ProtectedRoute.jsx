import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/stores/useAuth'

export default function ProtectedRoute({ children }) {
    const location = useLocation()
    const isAuthenticated = useAuth((state) => state.isAuthenticated)

    if (!isAuthenticated) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />
    }

    return children
}
