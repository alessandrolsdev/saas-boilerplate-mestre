import { useState } from 'react'
import { CalendarClock, Headphones, UserPlus } from 'lucide-react'
import LeadConsentForm from './LeadConsentForm'

export default function ChatActionCard({ accentColor, onAction }) {
    const [mode, setMode] = useState('lead')
    const [supportReason, setSupportReason] = useState('')
    const [supportContact, setSupportContact] = useState('')
    const [demo, setDemo] = useState({ name: '', email: '', phone: '', preferred_date: '', notes: '' })

    const updateDemo = (field, value) => setDemo((current) => ({ ...current, [field]: value }))

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 grid grid-cols-3 gap-2">
                {[
                    { id: 'lead', label: 'Lead', icon: UserPlus },
                    { id: 'support', label: 'Humano', icon: Headphones },
                    { id: 'demo', label: 'Demo', icon: CalendarClock },
                ].map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        onClick={() => setMode(item.id)}
                        className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-semibold ${mode === item.id ? 'text-white' : 'border-slate-200 text-slate-600'}`}
                        style={mode === item.id ? { backgroundColor: accentColor, borderColor: accentColor } : undefined}
                    >
                        <item.icon className="h-3.5 w-3.5" />
                        {item.label}
                    </button>
                ))}
            </div>

            {mode === 'lead' && (
                <LeadConsentForm
                    accentColor={accentColor}
                    onSubmit={(payload) => onAction('create_lead', payload)}
                />
            )}

            {mode === 'support' && (
                <form
                    className="space-y-3"
                    onSubmit={(event) => {
                        event.preventDefault()
                        onAction('request_human_support', {
                            reason: supportReason,
                            preferred_contact: supportContact,
                        })
                    }}
                >
                    <textarea className="min-h-20 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Motivo" value={supportReason} onChange={(event) => setSupportReason(event.target.value)} required />
                    <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Contato preferido" value={supportContact} onChange={(event) => setSupportContact(event.target.value)} />
                    <button className="w-full rounded-lg px-3 py-2 text-sm font-semibold text-white" style={{ backgroundColor: accentColor }}>
                        Encaminhar
                    </button>
                </form>
            )}

            {mode === 'demo' && (
                <form
                    className="space-y-3"
                    onSubmit={(event) => {
                        event.preventDefault()
                        onAction('schedule_demo', demo)
                    }}
                >
                    <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Nome" value={demo.name} onChange={(event) => updateDemo('name', event.target.value)} required />
                    <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Email" type="email" value={demo.email} onChange={(event) => updateDemo('email', event.target.value)} />
                    <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Telefone" value={demo.phone} onChange={(event) => updateDemo('phone', event.target.value)} />
                    <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Data preferida" value={demo.preferred_date} onChange={(event) => updateDemo('preferred_date', event.target.value)} />
                    <textarea className="min-h-16 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Notas" value={demo.notes} onChange={(event) => updateDemo('notes', event.target.value)} />
                    <button className="w-full rounded-lg px-3 py-2 text-sm font-semibold text-white" style={{ backgroundColor: accentColor }}>
                        Solicitar demo
                    </button>
                </form>
            )}
        </div>
    )
}
