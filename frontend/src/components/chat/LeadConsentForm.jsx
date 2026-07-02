import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'

export default function LeadConsentForm({ accentColor, onSubmit }) {
    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        company: '',
        interest: '',
        consent: false,
    })

    const update = (field, value) => setForm((current) => ({ ...current, [field]: value }))

    const submit = (event) => {
        event.preventDefault()
        onSubmit(form)
    }

    return (
        <form onSubmit={submit} className="space-y-3">
            <div className="grid grid-cols-1 gap-2">
                <input className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Nome" value={form.name} onChange={(event) => update('name', event.target.value)} required />
                <input className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Email" type="email" value={form.email} onChange={(event) => update('email', event.target.value)} />
                <input className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Telefone" value={form.phone} onChange={(event) => update('phone', event.target.value)} />
                <input className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Empresa" value={form.company} onChange={(event) => update('company', event.target.value)} />
                <textarea className="min-h-20 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" placeholder="Interesse" value={form.interest} onChange={(event) => update('interest', event.target.value)} />
            </div>
            <label className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                <input className="mt-1" type="checkbox" checked={form.consent} onChange={(event) => update('consent', event.target.checked)} required />
                Autorizo o registro dos meus dados para contato comercial sobre esta demonstração.
            </label>
            <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-white"
                style={{ backgroundColor: accentColor }}
            >
                <CheckCircle2 className="h-4 w-4" />
                Registrar lead
            </button>
        </form>
    )
}
