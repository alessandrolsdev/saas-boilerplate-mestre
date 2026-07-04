import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AnimatePresence } from 'framer-motion'

// Animation Components
import SmoothScroll from './components/layout/SmoothScroll'
import { ToastProvider } from './components/ui/Toast'
import { ThemeProvider } from './components/ui/ThemeToggle'
import ErrorBoundary from './components/ErrorBoundary'
import MainLayout from './components/layout/MainLayout'
import ProtectedRoute from './components/auth/ProtectedRoute'

// Pages & Layouts
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'

// Dashboards Personalizados
import BeautyDashboard from './pages/beauty/BeautyDashboard'
import GymDashboard from './pages/gym/GymDashboard'
import FinanceDashboard from './pages/finance/FinanceDashboard'
import Clients from './pages/finance/Clients'
import Charges from './pages/finance/Charges'
import AiDashboard from './pages/ai/AiDashboard'
import AiConversations from './pages/ai/AiConversations'
import AiLeads from './pages/ai/AiLeads'
import AiKnowledge from './pages/ai/AiKnowledge'
import AiSettings from './pages/ai/AiSettings'

// Landing Pages
import MasterHome from './pages/landing/MasterHome'
import LegalLP from './pages/landing/LegalLP'
import ConstructionLP from './pages/landing/ConstructionLP'
import BeautySalonLP from './pages/landing/BeautySalonLP'
import GymLP from './pages/landing/GymLP'
import PizzariaLP from './pages/landing/PizzariaLP'
import FinancialLP from './pages/landing/FinancialLP'

// Vistas internas Beauty
import Appointments from './pages/beauty/Appointments'
import Services from './pages/beauty/Services'
import Professionals from './pages/beauty/Professionals'

// Vistas internas Gym
import Members from './pages/gym/Members'
import CheckIns from './pages/gym/CheckIns'
import Plans from './pages/gym/Plans'
import GymPayments from './pages/gym/GymPayments'

// React Query Client
const queryClient = new QueryClient()

// Animated Routes Wrapper
export function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public Landing Pages */}
        <Route path="/" element={<MasterHome />} />
        <Route path="/beleza" element={<BeautySalonLP />} />
        <Route path="/academia" element={<GymLP />} />
        <Route path="/financeiro" element={<FinancialLP />} />

        {/* Landing Pages de Alta Conversão (Nichos) */}
        <Route path="/advogado" element={<LegalLP />} />
        <Route path="/terraplanagem" element={<ConstructionLP />} />
        <Route path="/pizzaria" element={<PizzariaLP />} />


        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Private Routes (Wrapped in MainLayout) */}
        <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          {/* Main Dashboard */}
          <Route path="/dashboard" element={<Dashboard />} />

          {/* Financial SaaS */}
          <Route path="/finance" element={<Navigate to="/finance-dashboard" replace />} />
          <Route path="/finance-dashboard" element={<FinanceDashboard />} />
          <Route path="/finance/clients" element={<Clients />} />
          <Route path="/finance/charges" element={<Charges />} />

          {/* Beauty SaaS */}
          <Route path="/beauty" element={<Navigate to="/beauty/dashboard" replace />} />
          <Route path="/beauty/dashboard" element={<BeautyDashboard />} />
          <Route path="/beauty/appointments" element={<Appointments />} />
          <Route path="/beauty/services" element={<Services />} />
          <Route path="/beauty/professionals" element={<Professionals />} />

          {/* Gym SaaS */}
          <Route path="/gym" element={<Navigate to="/gym/dashboard" replace />} />
          <Route path="/gym/dashboard" element={<GymDashboard />} />
          <Route path="/gym/members" element={<Members />} />
          <Route path="/gym/check-ins" element={<CheckIns />} />
          <Route path="/gym/plans" element={<Plans />} />
          <Route path="/gym/payments" element={<GymPayments />} />

          {/* AI Chatbot Admin */}
          <Route path="/ai" element={<Navigate to="/ai/dashboard" replace />} />
          <Route path="/ai/dashboard" element={<AiDashboard />} />
          <Route path="/ai/conversations" element={<AiConversations />} />
          <Route path="/ai/leads" element={<AiLeads />} />
          <Route path="/ai/knowledge" element={<AiKnowledge />} />
          <Route path="/ai/settings" element={<AiSettings />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

    </AnimatePresence>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <ToastProvider>
            <BrowserRouter>
              <SmoothScroll />
              <AnimatedRoutes />
            </BrowserRouter>
          </ToastProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}

export default App
