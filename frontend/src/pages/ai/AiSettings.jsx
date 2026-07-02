import { useEffect, useState } from 'react'
import { getAiSettings, updateAiSettings } from '@/services/aiAdminApi'
import { useAiOrganization } from './useAiOrganization'

export default function AiSettings() {
    const organizationSlug = useAiOrganization()
    const [settings, setSettings] = useState(null)
    const [status, setStatus] = useState('')

    useEffect(() => {
        getAiSettings(organizationSlug).then(setSettings)
    }, [organizationSlug])

    const save = async () => {
        const updated = await updateAiSettings(organizationSlug, {
            assistant_name: settings.assistant_name,
            assistant_tone: settings.assistant_tone,
            welcome_message: settings.welcome_message,
            primary_color: settings.primary_color,
        })
        setSettings(updated)
        setStatus('Configuração salva.')
    }

    if (!settings) {
        return <div className="text-sm text-slate-400">Carregando...</div>
    }

    return (
        <div className="max-w-3xl space-y-6">
            <h1 className="text-3xl font-black uppercase text-white">Configurações</h1>
            <section className="space-y-4 rounded-2xl border border-white/5 bg-slate-900/70 p-6">
                <label className="block">
                    <span className="mb-1 block text-xs font-black uppercase text-slate-500">Nome do assistente</span>
                    <input className="w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-white" value={settings.assistant_name} onChange={(event) => setSettings({ ...settings, assistant_name: event.target.value })} />
                </label>
                <label className="block">
                    <span className="mb-1 block text-xs font-black uppercase text-slate-500">Tom</span>
                    <textarea className="min-h-24 w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-white" value={settings.assistant_tone} onChange={(event) => setSettings({ ...settings, assistant_tone: event.target.value })} />
                </label>
                <label className="block">
                    <span className="mb-1 block text-xs font-black uppercase text-slate-500">Mensagem inicial</span>
                    <textarea className="min-h-24 w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-white" value={settings.welcome_message} onChange={(event) => setSettings({ ...settings, welcome_message: event.target.value })} />
                </label>
                <label className="block">
                    <span className="mb-1 block text-xs font-black uppercase text-slate-500">Cor principal</span>
                    <input className="w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-white" value={settings.primary_color} onChange={(event) => setSettings({ ...settings, primary_color: event.target.value })} />
                </label>
                <div className="flex items-center gap-3">
                    <button className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-black text-slate-950" onClick={save}>Salvar</button>
                    {status && <span className="text-sm text-emerald-400">{status}</span>}
                </div>
            </section>
        </div>
    )
}
