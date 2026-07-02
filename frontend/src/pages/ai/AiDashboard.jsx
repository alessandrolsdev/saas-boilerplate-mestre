import { useEffect, useState } from 'react'
import { Bot, CalendarClock, Headphones, MessageSquareText, UserRoundPlus } from 'lucide-react'
import { getAiDashboard } from '@/services/aiAdminApi'
import { useAiOrganization } from './useAiOrganization'

export default function AiDashboard() {
    const organizationSlug = useAiOrganization()
    const [data, setData] = useState(null)
    const [error, setError] = useState('')

    useEffect(() => {
        let active = true
        getAiDashboard(organizationSlug)
            .then((payload) => active && setData(payload))
            .catch((requestError) => active && setError(requestError.message))
        return () => {
            active = false
        }
    }, [organizationSlug])

    const metrics = data?.metrics || {}
    const cards = [
        { label: 'Conversas', value: metrics.conversations || 0, icon: MessageSquareText, color: 'text-blue-400', bg: 'bg-blue-500/10' },
        { label: 'Leads', value: metrics.leads || 0, icon: UserRoundPlus, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
        { label: 'Demonstrações', value: metrics.demo_requests || 0, icon: CalendarClock, color: 'text-violet-400', bg: 'bg-violet-500/10' },
        { label: 'Atendimento', value: metrics.handoff_requests || 0, icon: Headphones, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    ]

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-300">
                    <Bot className="h-7 w-7" />
                </div>
                <div>
                    <h1 className="text-3xl font-black uppercase tracking-tight text-white">AI Dashboard</h1>
                    <p className="text-sm font-medium text-slate-400">{data?.organization?.name || organizationSlug}</p>
                </div>
            </div>

            {error && <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>}

            <div className="grid gap-4 md:grid-cols-4">
                {cards.map((card) => (
                    <div key={card.label} className="rounded-2xl border border-white/5 bg-slate-900/70 p-6">
                        <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${card.bg}`}>
                            <card.icon className={`h-5 w-5 ${card.color}`} />
                        </div>
                        <div className="text-3xl font-black text-white">{card.value}</div>
                        <div className="mt-1 text-xs font-bold uppercase tracking-wide text-slate-500">{card.label}</div>
                    </div>
                ))}
            </div>

            <div className="rounded-2xl border border-white/5 bg-slate-900/70 p-6">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-xl font-black uppercase text-white">Perguntas sem resposta</h2>
                    <span className="rounded-full bg-slate-950 px-3 py-1 text-sm font-bold text-slate-300">
                        {metrics.unanswered_questions || 0}
                    </span>
                </div>
                <div className="space-y-3">
                    {(data?.recent_conversations || []).map((conversation) => (
                        <div key={conversation.id} className="flex items-center justify-between rounded-xl border border-white/5 bg-slate-950/60 px-4 py-3">
                            <div>
                                <div className="font-semibold text-white">Conversa #{conversation.id}</div>
                                <div className="text-xs text-slate-500">{conversation.status}</div>
                            </div>
                            <div className="text-xs text-slate-500">{conversation.visitor_email || conversation.visitor_id}</div>
                        </div>
                    ))}
                    {!data?.recent_conversations?.length && (
                        <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-500">
                            Nenhuma conversa registrada.
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
