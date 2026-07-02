import { useEffect, useState } from 'react'
import { getAiLeads } from '@/services/aiAdminApi'
import { useAiOrganization } from './useAiOrganization'

export default function AiLeads() {
    const organizationSlug = useAiOrganization()
    const [data, setData] = useState({ leads: [], demo_requests: [], handoff_requests: [] })

    useEffect(() => {
        let active = true
        getAiLeads(organizationSlug).then((payload) => active && setData(payload))
        return () => {
            active = false
        }
    }, [organizationSlug])

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-black uppercase text-white">Leads e solicitações</h1>
            <div className="grid gap-6 lg:grid-cols-3">
                <List title="Leads" items={data.leads} render={(item) => (
                    <>
                        <div className="font-bold text-white">{item.name}</div>
                        <div className="text-xs text-slate-500">{item.email || item.phone || 'Sem contato'}</div>
                        <div className="mt-2 text-sm text-slate-300">{item.interest}</div>
                    </>
                )} />
                <List title="Demonstrações" items={data.demo_requests} render={(item) => (
                    <>
                        <div className="font-bold text-white">{item.name}</div>
                        <div className="text-xs text-slate-500">{item.preferred_date || 'Data a combinar'}</div>
                        <div className="mt-2 text-sm text-slate-300">{item.notes}</div>
                    </>
                )} />
                <List title="Atendimento humano" items={data.handoff_requests} render={(item) => (
                    <>
                        <div className="font-bold text-white">{item.reason}</div>
                        <div className="text-xs text-slate-500">{item.preferred_contact || 'Contato não informado'}</div>
                    </>
                )} />
            </div>
        </div>
    )
}

function List({ title, items, render }) {
    return (
        <section className="rounded-2xl border border-white/5 bg-slate-900/70 p-5">
            <h2 className="mb-4 text-xl font-black uppercase text-white">{title}</h2>
            <div className="space-y-3">
                {items.map((item) => (
                    <div key={item.id} className="rounded-xl border border-white/5 bg-slate-950/60 p-4">
                        {render(item)}
                    </div>
                ))}
                {!items.length && <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-500">Sem registros.</div>}
            </div>
        </section>
    )
}
