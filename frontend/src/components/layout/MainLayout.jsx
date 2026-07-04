import { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
    LayoutDashboard, Users, LogOut, Bell, Search,
    Menu, Calendar, Scissors, Dumbbell,
    CreditCard, QrCode, CheckCircle2, DollarSign,
    Bot, MessageSquareText, Database, Settings,
    Palette, X, Inbox, PanelLeftClose, PanelLeftOpen,
    Check
} from 'lucide-react'
import { useAuth } from '@/stores/useAuth'
import { cn } from '@/lib/utils'
import ProductSwitcher from '../layout/ProductSwitcher'
import Breadcrumbs from './Breadcrumbs'
import BusinessChatWidget from '@/components/chat/BusinessChatWidget'
import { useAiOrganization } from '@/pages/ai/useAiOrganization'

export default function MainLayout() {
    const navigate = useNavigate()
    const location = useLocation()
    const logout = useAuth((state) => state.logout)
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [notificationsOpen, setNotificationsOpen] = useState(false)
    const [customizerOpen, setCustomizerOpen] = useState(false)
    const [chromeStyle, setChromeStyle] = useState('brand')
    const [density, setDensity] = useState('comfortable')
    const aiOrganizationSlug = useAiOrganization()

    // Dynamic Menu Items based on Route
    const getMenuItems = () => {
        const path = location.pathname;

        if (path.includes('/ai')) {
            return [
                { icon: Bot, label: 'Dashboard IA', path: '/ai/dashboard' },
                { icon: MessageSquareText, label: 'Conversas', path: '/ai/conversations' },
                { icon: Users, label: 'Leads', path: '/ai/leads' },
                { icon: Database, label: 'Conhecimento', path: '/ai/knowledge' },
                { icon: Settings, label: 'Configurações', path: '/ai/settings' },
            ];
        } else if (path.includes('/beauty')) {
            return [
                { icon: LayoutDashboard, label: 'Dashboard', path: '/beauty/dashboard' },
                { icon: Calendar, label: 'Agenda', path: '/beauty/appointments' },
                { icon: Users, label: 'Profissionais', path: '/beauty/professionals' },
                { icon: Scissors, label: 'Serviços', path: '/beauty/services' },
            ];
        } else if (path.includes('/gym')) {
            return [
                { icon: LayoutDashboard, label: 'Dashboard', path: '/gym/dashboard' },
                { icon: Users, label: 'Membros', path: '/gym/members' },
                { icon: QrCode, label: 'Check-ins', path: '/gym/check-ins' },
                { icon: CheckCircle2, label: 'Planos', path: '/gym/plans' },
                { icon: DollarSign, label: 'Pagamentos', path: '/gym/payments' },
            ];
        } else {
            // Default (Finance)
            return [
                { icon: LayoutDashboard, label: 'Visão Geral', path: '/finance-dashboard' },
                { icon: Users, label: 'Clientes', path: '/finance/clients' },
                { icon: CreditCard, label: 'Cobranças', path: '/finance/charges' },
            ];
        }
    };

    // Dynamic Theme based on Route
    const getTheme = () => {
        const path = location.pathname;
        if (path.includes('/ai')) {
            return {
                name: 'ai',
                gradient: 'from-cyan-500 to-blue-500',
                sidebarBorder: 'border-cyan-900/20',
                activeItem: 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20',
                ambient: 'bg-cyan-500/10',
                accent: 'text-cyan-400',
                logo: <>AI<span className="text-cyan-400">Flow</span></>
            };
        } else if (path.includes('/beauty')) {
            return {
                name: 'beauty',
                gradient: 'from-rose-500 to-pink-500',
                sidebarBorder: 'border-rose-900/20',
                activeItem: 'bg-rose-600 text-white shadow-lg shadow-rose-500/20',
                ambient: 'bg-rose-600/10',
                accent: 'text-rose-500',
                logo: <>Beauty<span className="text-rose-500">Flow</span></>
            };
        } else if (path.includes('/gym')) {
            return {
                name: 'gym',
                gradient: 'from-orange-500 to-red-500',
                sidebarBorder: 'border-orange-900/20',
                activeItem: 'bg-orange-600 text-white shadow-lg shadow-orange-500/20',
                ambient: 'bg-orange-600/10',
                accent: 'text-orange-500',
                logo: <>Gym<span className="text-orange-500">Flow</span></>
            };
        } else {
            return {
                name: 'finance',
                gradient: 'from-indigo-500 to-purple-500',
                sidebarBorder: 'border-slate-800',
                activeItem: 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20',
                ambient: 'bg-indigo-600/10',
                accent: 'text-indigo-500',
                logo: <>SaaS<span className="text-indigo-500">Mestre</span></>
            };
        }
    };

    const menuItems = getMenuItems();
    const theme = getTheme();
    const getChromeOptions = () => {
        const brandStyles = {
            ai: {
                sidebar: 'bg-[#06141f] text-slate-100',
                header: 'bg-[#071521]/92 text-slate-100',
                panel: 'bg-[#071521]/95',
                border: 'border-cyan-400/15',
                inactiveItem: 'text-cyan-100/70 hover:bg-cyan-400/10 hover:text-cyan-50',
                control: 'border-cyan-400/15 bg-cyan-400/10 text-cyan-50 hover:bg-cyan-400/15',
            },
            beauty: {
                sidebar: 'bg-[#21111b] text-rose-50',
                header: 'bg-[#24121d]/92 text-rose-50',
                panel: 'bg-[#24121d]/95',
                border: 'border-rose-300/15',
                inactiveItem: 'text-rose-100/70 hover:bg-rose-400/10 hover:text-rose-50',
                control: 'border-rose-300/15 bg-rose-300/10 text-rose-50 hover:bg-rose-300/15',
            },
            gym: {
                sidebar: 'bg-[#150c07] text-orange-50',
                header: 'bg-[#120d09]/92 text-orange-50',
                panel: 'bg-[#120d09]/95',
                border: 'border-orange-300/15',
                inactiveItem: 'text-orange-100/70 hover:bg-orange-400/10 hover:text-orange-50',
                control: 'border-orange-300/15 bg-orange-300/10 text-orange-50 hover:bg-orange-300/15',
            },
            finance: {
                sidebar: 'bg-[#05070d] text-slate-100',
                header: 'bg-[#070a12]/94 text-slate-100',
                panel: 'bg-[#070a12]/95',
                border: 'border-indigo-300/14',
                inactiveItem: 'text-slate-400 hover:bg-indigo-400/10 hover:text-white',
                control: 'border-indigo-300/14 bg-white/[0.045] text-slate-100 hover:bg-indigo-300/10',
            },
        }

        return {
            dark: {
                label: 'Escuro',
                description: 'Base neutra',
                sidebar: 'bg-slate-950 text-slate-100',
                header: 'bg-slate-950/85 text-slate-100',
                panel: 'bg-slate-950/95',
                border: theme.sidebarBorder,
                inactiveItem: 'text-slate-400 hover:bg-slate-900 hover:text-white',
                control: 'border-slate-800 bg-slate-900/70 text-slate-200 hover:bg-slate-800',
                logoText: 'text-white',
            },
            brand: {
                label: 'Marca',
                description: 'Cor do produto',
                ...brandStyles[theme.name],
                logoText: 'text-white',
            },
            clean: {
                label: 'Claro',
                description: 'Topo leve',
                sidebar: 'bg-white text-slate-950',
                header: 'bg-white/90 text-slate-950',
                panel: 'bg-slate-950/95',
                border: 'border-slate-200',
                inactiveItem: 'text-slate-600 hover:bg-slate-100 hover:text-slate-950',
                control: 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100',
                logoText: 'text-slate-950',
            },
        }
    }

    const chromeOptions = getChromeOptions()
    const chrome = chromeOptions[chromeStyle]
    const isImmersiveDashboard = ['/gym/dashboard', '/beauty/dashboard', '/finance-dashboard'].includes(location.pathname)
    const densityClasses = density === 'compact'
        ? {
            sidebarHeader: 'h-16',
            header: 'h-16 px-6',
            navItem: 'px-3 py-2.5',
            page: 'p-5',
        }
        : {
            sidebarHeader: 'h-20',
            header: 'h-20 px-8',
            navItem: 'px-4 py-3',
            page: 'p-8',
        }

    const notifications = [
        { title: 'Receita atualizada', description: 'Novos dados mock sincronizados no dashboard.' },
        { title: 'Lead no chat', description: 'Um visitante pediu demonstração pelo chatbot.' },
        { title: 'Rota pronta', description: 'Atalhos de produto levam ao dashboard correto.' },
    ]

    const getChatTenantSlug = () => {
        const path = location.pathname
        if (path.includes('/ai')) return aiOrganizationSlug
        if (path.includes('/beauty')) return 'beautyflow'
        if (path.includes('/gym')) return 'gymflow'
        return 'financeflow'
    }
    const chatTenantSlug = getChatTenantSlug()

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <div className="flex min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-indigo-500/30">

            {/* Sidebar Desktop */}
            <aside className={cn(
                "fixed h-screen border-r z-50 transition-all duration-300 flex flex-col",
                sidebarOpen ? "w-64" : "w-20",
                chrome.sidebar,
                chrome.border
            )}>
                <div className={cn("flex items-center justify-between gap-3 border-b px-4", densityClasses.sidebarHeader, chrome.border)}>
                    <div className={cn("flex items-center gap-2 font-bold text-xl", chrome.logoText)}>
                        {sidebarOpen ? theme.logo : <span className={theme.accent}>SM</span>}
                    </div>
                    <button
                        type="button"
                        onClick={() => setSidebarOpen((current) => !current)}
                        className={cn("hidden rounded-lg border p-2 transition-colors lg:inline-flex", chrome.control)}
                        aria-label={sidebarOpen ? 'Recolher menu lateral' : 'Expandir menu lateral'}
                    >
                        {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
                    </button>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-2">
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path
                        return (
                            <button
                                key={item.path}
                                onClick={() => navigate(item.path)}
                                className={cn(
                                    "w-full flex items-center gap-3 rounded-xl transition-all relative group",
                                    densityClasses.navItem,
                                    isActive ? theme.activeItem : chrome.inactiveItem
                                )}
                            >
                                <item.icon size={20} />
                                {sidebarOpen && <span>{item.label}</span>}

                                {!sidebarOpen && (
                                    <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-xs rounded opacity-0 group-hover:opacity-100 whitespace-nowrap z-50 pointer-events-none">
                                        {item.label}
                                    </div>
                                )}
                            </button>
                        )
                    })}
                </nav>

                <div className={cn("p-4 border-t", chrome.border)}>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-all"
                    >
                        <LogOut size={20} />
                        {sidebarOpen && <span>Sair</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className={cn(
                "flex-1 min-h-screen transition-all duration-300 relative",
                sidebarOpen ? "ml-64" : "ml-20"
            )}>
                {/* Ambient Light */}
                <div className={cn(
                    "absolute top-0 left-0 w-[600px] h-[400px] blur-[120px] pointer-events-none rounded-full mix-blend-screen z-0",
                    theme.ambient
                )} />

                <header className={cn(
                    "sticky top-0 z-40 flex items-center justify-between backdrop-blur-xl border-b",
                    densityClasses.header,
                    chrome.header,
                    chrome.border
                )}>
                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className={cn("p-2 rounded-lg transition-colors lg:hidden", chrome.control)}
                            aria-label={sidebarOpen ? 'Recolher menu lateral' : 'Expandir menu lateral'}
                        >
                            <Menu size={20} />
                        </button>

                        {/* Product Switcher - NEW */}
                        <div className={cn("border-r pr-4 mr-2", chrome.border)}>
                            <ProductSwitcher />
                        </div>

                        <div className="relative hidden md:block">
                            <form
                                onSubmit={(event) => event.preventDefault()}
                                className={cn("flex items-center gap-2 px-3 py-1.5 rounded-lg border", chrome.control)}
                            >
                                <Search size={14} />
                                <input
                                    value={searchTerm}
                                    onChange={(event) => setSearchTerm(event.target.value)}
                                    className="bg-transparent border-none outline-none text-sm w-48 placeholder:text-slate-500"
                                    placeholder="Buscar..."
                                />
                                {searchTerm && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchTerm('')}
                                        className="rounded-md p-1 text-slate-400 hover:text-white"
                                        aria-label="Limpar busca"
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                            </form>
                            {searchTerm && (
                                <div className={cn("absolute left-0 top-full mt-2 w-80 rounded-2xl border p-4 shadow-2xl backdrop-blur-xl", chrome.panel, chrome.border)}>
                                    <div className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Busca local</div>
                                    <p className="mt-2 text-sm text-slate-300">
                                        Filtrando mock por <span className="font-bold text-white">{searchTerm}</span>. Use os atalhos do menu para abrir a área relacionada.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setNotificationsOpen((current) => !current)}
                                className={cn("p-2 transition-colors relative rounded-lg border", chrome.control)}
                                aria-label="Abrir notificações"
                            >
                                <Bell size={20} />
                                <span className={cn("absolute top-2 right-2 w-2 h-2 rounded-full", theme.activeItem.split(' ')[0])}></span>
                            </button>
                            {notificationsOpen && (
                                <div className={cn("absolute right-0 top-full mt-3 w-80 rounded-2xl border p-4 shadow-2xl backdrop-blur-xl", chrome.panel, chrome.border)}>
                                    <div className="mb-3 flex items-center gap-2 text-sm font-black uppercase tracking-wide text-white">
                                        <Inbox size={16} />
                                        Notificações
                                    </div>
                                    <div className="space-y-3">
                                        {notifications.map((notification) => (
                                            <div key={notification.title} className="rounded-xl border border-white/10 bg-white/5 p-3">
                                                <div className="text-sm font-bold text-white">{notification.title}</div>
                                                <p className="mt-1 text-xs leading-relaxed text-slate-400">{notification.description}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setCustomizerOpen((current) => !current)}
                                className={cn("flex items-center gap-2 rounded-full border p-1 pr-3 transition-colors", chrome.control)}
                                aria-label="Personalizar aparência"
                            >
                                <span className={cn("grid h-8 w-8 place-items-center rounded-full bg-gradient-to-tr", theme.gradient)}>
                                    <Palette size={16} className="text-white" />
                                </span>
                                <Settings size={16} />
                            </button>

                            {customizerOpen && (
                                <div className={cn("absolute right-0 top-full mt-3 w-96 rounded-2xl border p-5 shadow-2xl backdrop-blur-xl", chrome.panel, chrome.border)}>
                                    <div className="mb-4">
                                        <div className="text-sm font-black uppercase tracking-wide text-white">Aparência do painel</div>
                                        <p className="mt-1 text-xs leading-relaxed text-slate-400">Ajuste rápido da barra lateral, topo e densidade da área administrativa.</p>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <div className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-slate-500">Cores</div>
                                            <div className="grid grid-cols-3 gap-2">
                                                {Object.entries(chromeOptions).map(([key, option]) => (
                                                    <button
                                                        key={key}
                                                        type="button"
                                                        onClick={() => setChromeStyle(key)}
                                                        className={cn(
                                                            "rounded-xl border p-3 text-left transition-colors",
                                                            chromeStyle === key ? "border-white/30 bg-white/15 text-white" : "border-white/10 bg-white/5 text-slate-400 hover:bg-white/10"
                                                        )}
                                                    >
                                                        <div className="flex items-center justify-between text-sm font-bold">
                                                            {option.label}
                                                            {chromeStyle === key && <Check size={14} />}
                                                        </div>
                                                        <div className="mt-1 text-[11px]">{option.description}</div>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <div className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-slate-500">Densidade</div>
                                            <div className="grid grid-cols-2 gap-2">
                                                {[
                                                    { key: 'comfortable', label: 'Conforto' },
                                                    { key: 'compact', label: 'Compacto' },
                                                ].map((option) => (
                                                    <button
                                                        key={option.key}
                                                        type="button"
                                                        onClick={() => setDensity(option.key)}
                                                        className={cn(
                                                            "rounded-xl border px-3 py-2 text-sm font-bold transition-colors",
                                                            density === option.key ? "border-white/30 bg-white/15 text-white" : "border-white/10 bg-white/5 text-slate-400 hover:bg-white/10"
                                                        )}
                                                    >
                                                        {option.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <div className={cn(
                    "relative z-10",
                    isImmersiveDashboard
                        ? "max-w-none p-0"
                        : cn("max-w-[1600px] mx-auto", densityClasses.page)
                )}>
                    {!isImmersiveDashboard && <Breadcrumbs />}
                    <Outlet />
                </div>
            </main>

            <BusinessChatWidget tenant={chatTenantSlug} context="admin" />

        </div>
    )
}
