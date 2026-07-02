import { useEffect, useState } from 'react'
import { getAiConversation, getAiConversations } from '@/services/aiAdminApi'
import { useAiOrganization } from './useAiOrganization'

export default function AiConversations() {
    const organizationSlug = useAiOrganization()
    const [conversations, setConversations] = useState([])
    const [selected, setSelected] = useState(null)

    useEffect(() => {
        let active = true
        getAiConversations(organizationSlug).then((payload) => {
            if (active) setConversations(payload)
        })
        return () => {
            active = false
        }
    }, [organizationSlug])

    const openConversation = async (conversationId) => {
        const payload = await getAiConversation(organizationSlug, conversationId)
        setSelected(payload)
    }

    return (
        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
            <section className="rounded-2xl border border-white/5 bg-slate-900/70 p-5">
                <h1 className="mb-4 text-2xl font-black uppercase text-white">Conversas</h1>
                <div className="space-y-2">
                    {conversations.map((conversation) => (
                        <button
                            key={conversation.id}
                            type="button"
                            onClick={() => openConversation(conversation.id)}
                            className="w-full rounded-xl border border-white/5 bg-slate-950/60 p-4 text-left hover:border-cyan-500/40"
                        >
                            <div className="font-bold text-white">#{conversation.id}</div>
                            <div className="text-xs text-slate-500">{conversation.visitor_email || conversation.visitor_id}</div>
                            <div className="mt-2 inline-flex rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-300">{conversation.status}</div>
                        </button>
                    ))}
                </div>
            </section>

            <section className="rounded-2xl border border-white/5 bg-slate-900/70 p-5">
                <h2 className="mb-4 text-2xl font-black uppercase text-white">Histórico</h2>
                {!selected && <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-500">Selecione uma conversa.</div>}
                {selected && (
                    <div className="space-y-4">
                        {selected.messages.map((message) => (
                            <div key={message.id} className="rounded-xl border border-white/5 bg-slate-950/60 p-4">
                                <div className="mb-2 text-xs font-black uppercase tracking-wide text-cyan-300">{message.role}</div>
                                <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">{message.content}</div>
                                {!!message.citations?.length && (
                                    <div className="mt-3 text-xs text-slate-500">Fontes: {message.citations.map((source) => source.title).join(', ')}</div>
                                )}
                                {!!message.tools?.length && (
                                    <div className="mt-2 text-xs text-slate-500">Ferramentas: {message.tools.map((tool) => tool.name).join(', ')}</div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    )
}
