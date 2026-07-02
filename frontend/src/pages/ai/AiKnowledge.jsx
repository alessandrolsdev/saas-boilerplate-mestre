import { useCallback, useEffect, useState } from 'react'
import { getAiKnowledge, updateAiDocumentStatus, updateAiKnowledgeSection } from '@/services/aiAdminApi'
import { useAiOrganization } from './useAiOrganization'

export default function AiKnowledge() {
    const organizationSlug = useAiOrganization()
    const [documents, setDocuments] = useState([])
    const [editing, setEditing] = useState(null)

    const load = useCallback(() => getAiKnowledge(organizationSlug).then(setDocuments), [organizationSlug])

    useEffect(() => {
        load()
    }, [load])

    const saveSection = async () => {
        await updateAiKnowledgeSection(organizationSlug, editing.id, {
            title: editing.title,
            content: editing.content,
            keywords: editing.keywords,
            display_order: editing.display_order,
        })
        setEditing(null)
        load()
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-black uppercase text-white">Conhecimento</h1>
            <div className="space-y-5">
                {documents.map((document) => (
                    <section key={document.id} className="rounded-2xl border border-white/5 bg-slate-900/70 p-5">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-xl font-black text-white">{document.title}</h2>
                                <div className="text-xs text-slate-500">{document.slug}</div>
                            </div>
                            <select
                                value={document.status}
                                onChange={async (event) => {
                                    await updateAiDocumentStatus(organizationSlug, document.id, event.target.value)
                                    load()
                                }}
                                className="rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white"
                            >
                                <option value="draft">draft</option>
                                <option value="published">published</option>
                                <option value="archived">archived</option>
                            </select>
                        </div>
                        <div className="grid gap-3 md:grid-cols-2">
                            {document.sections.map((section) => (
                                <button
                                    key={section.id}
                                    type="button"
                                    onClick={() => setEditing(section)}
                                    className="rounded-xl border border-white/5 bg-slate-950/60 p-4 text-left hover:border-cyan-500/40"
                                >
                                    <div className="text-xs font-black uppercase text-cyan-300">{section.section_key}</div>
                                    <div className="mt-1 font-bold text-white">{section.title}</div>
                                    <div className="mt-2 line-clamp-3 text-sm text-slate-400">{section.content}</div>
                                </button>
                            ))}
                        </div>
                    </section>
                ))}
            </div>

            {editing && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4">
                    <div className="w-full max-w-3xl rounded-2xl border border-white/10 bg-slate-950 p-6">
                        <h2 className="mb-4 text-xl font-black text-white">Editar seção</h2>
                        <div className="space-y-3">
                            <input className="w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-white" value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} />
                            <textarea className="min-h-56 w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-white" value={editing.content} onChange={(event) => setEditing({ ...editing, content: event.target.value })} />
                            <input className="w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-white" value={editing.keywords || ''} onChange={(event) => setEditing({ ...editing, keywords: event.target.value })} />
                        </div>
                        <div className="mt-5 flex justify-end gap-3">
                            <button className="rounded-lg border border-white/10 px-4 py-2 text-sm font-semibold text-slate-300" onClick={() => setEditing(null)}>Cancelar</button>
                            <button className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-black text-slate-950" onClick={saveSection}>Salvar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
