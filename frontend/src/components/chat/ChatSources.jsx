import { FileText } from 'lucide-react'

export default function ChatSources({ sources = [] }) {
    if (!sources.length) return null

    return (
        <div className="mt-3 space-y-2">
            {sources.map((source) => (
                <details
                    key={`${source.id}-${source.section_key}`}
                    className="rounded-lg border border-slate-200 bg-white/80 p-3 text-xs text-slate-700"
                >
                    <summary className="flex cursor-pointer items-center gap-2 font-semibold text-slate-900">
                        <FileText className="h-3.5 w-3.5" />
                        {source.title}
                    </summary>
                    <p className="mt-2 leading-relaxed">{source.content}</p>
                </details>
            ))}
        </div>
    )
}
