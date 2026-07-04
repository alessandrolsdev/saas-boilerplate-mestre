import { useState } from 'react'
import { CalendarClock, CheckCircle2, Headphones, UserPlus, X } from 'lucide-react'

const actions = [
    { id: 'lead', label: 'Lead', icon: UserPlus },
    { id: 'support', label: 'Humano', icon: Headphones },
    { id: 'demo', label: 'Demo', icon: CalendarClock },
]

const initialForms = {
    lead: { name: '', email: '', interest: '', consent: false },
    support: { reason: '', preferred_contact: '' },
    demo: { name: '', email: '', preferred_date: '', notes: '' },
}

export default function ChatActionCard({ accentColor, onAction }) {
    const [mode, setMode] = useState(null)
    const [forms, setForms] = useState(initialForms)

    const update = (formName, field, value) => {
        setForms((current) => ({
            ...current,
            [formName]: { ...current[formName], [field]: value },
        }))
    }

    const submit = (event, actionName, formName) => {
        event.preventDefault()
        onAction(actionName, forms[formName])
        setForms(initialForms)
        setMode(null)
    }

    return (
        <div className="border-t border-slate-200 bg-slate-50/95 px-3 py-2">
            <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Atalhos comerciais</span>
                <div className="flex gap-1.5">
                    {actions.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setMode((current) => (current === item.id ? null : item.id))}
                            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${mode === item.id ? 'text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}
                            style={mode === item.id ? { backgroundColor: accentColor, borderColor: accentColor } : undefined}
                        >
                            <item.icon className="h-3.5 w-3.5" />
                            {item.label}
                        </button>
                    ))}
                </div>
            </div>

            {mode && (
                <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
                    <div className="mb-3 flex items-center justify-between">
                        <strong className="text-sm text-slate-900">
                            {mode === 'lead' && 'Registrar interesse'}
                            {mode === 'support' && 'Pedir atendimento'}
                            {mode === 'demo' && 'Solicitar demo'}
                        </strong>
                        <button type="button" className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700" onClick={() => setMode(null)} aria-label="Fechar atalho">
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    {mode === 'lead' && (
                        <form className="space-y-2" onSubmit={(event) => submit(event, 'create_lead', 'lead')}>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <input aria-label="Nome do lead" className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Nome" value={forms.lead.name} onChange={(event) => update('lead', 'name', event.target.value)} required />
                                <input aria-label="Email do lead" className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Email" type="email" value={forms.lead.email} onChange={(event) => update('lead', 'email', event.target.value)} />
                            </div>
                            <input aria-label="Interesse do lead" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Interesse" value={forms.lead.interest} onChange={(event) => update('lead', 'interest', event.target.value)} />
                            <label className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                                <input className="mt-1" type="checkbox" checked={forms.lead.consent} onChange={(event) => update('lead', 'consent', event.target.checked)} required />
                                Autorizo contato comercial sobre esta conversa.
                            </label>
                            <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-white" style={{ backgroundColor: accentColor }}>
                                <CheckCircle2 className="h-4 w-4" />
                                Registrar lead
                            </button>
                        </form>
                    )}

                    {mode === 'support' && (
                        <form className="space-y-2" onSubmit={(event) => submit(event, 'request_human_support', 'support')}>
                            <textarea aria-label="Motivo do atendimento" className="min-h-16 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Motivo" value={forms.support.reason} onChange={(event) => update('support', 'reason', event.target.value)} required />
                            <input aria-label="Contato preferido" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Contato preferido" value={forms.support.preferred_contact} onChange={(event) => update('support', 'preferred_contact', event.target.value)} />
                            <button type="submit" className="w-full rounded-lg px-3 py-2 text-sm font-semibold text-white" style={{ backgroundColor: accentColor }}>
                                Encaminhar
                            </button>
                        </form>
                    )}

                    {mode === 'demo' && (
                        <form className="space-y-2" onSubmit={(event) => submit(event, 'schedule_demo', 'demo')}>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <input aria-label="Nome para demo" className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Nome" value={forms.demo.name} onChange={(event) => update('demo', 'name', event.target.value)} required />
                                <input aria-label="Email para demo" className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Email" type="email" value={forms.demo.email} onChange={(event) => update('demo', 'email', event.target.value)} />
                            </div>
                            <input aria-label="Data preferida" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Data preferida" value={forms.demo.preferred_date} onChange={(event) => update('demo', 'preferred_date', event.target.value)} />
                            <textarea aria-label="Notas da demo" className="min-h-14 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Notas" value={forms.demo.notes} onChange={(event) => update('demo', 'notes', event.target.value)} />
                            <button type="submit" className="w-full rounded-lg px-3 py-2 text-sm font-semibold text-white" style={{ backgroundColor: accentColor }}>
                                Solicitar demo
                            </button>
                        </form>
                    )}
                </div>
            )}
        </div>
    )
}
