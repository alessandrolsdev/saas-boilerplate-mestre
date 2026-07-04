import { X } from 'lucide-react'

import { cn } from '@/lib/utils'

export default function MetricDrilldownModal({ metric, onClose }) {
    if (!metric) return null

    return (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/78 p-4 backdrop-blur-sm">
            <div className="w-full max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-slate-950 text-white shadow-2xl shadow-black/50">
                <div className={cn("h-1 w-full bg-gradient-to-r", metric.gradient || 'from-slate-500 to-slate-300')} />

                <div className="flex items-start justify-between gap-5 border-b border-white/10 p-6">
                    <div>
                        <div className="text-xs font-black uppercase tracking-[0.24em] text-slate-500">{metric.kicker || 'Detalhamento'}</div>
                        <h2 className="mt-2 text-2xl font-black tracking-tight text-white">{metric.title}</h2>
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">{metric.description}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                        aria-label="Fechar detalhamento"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="grid gap-4 p-6 md:grid-cols-3">
                    {metric.summary?.map((item) => (
                        <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                            <div className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{item.label}</div>
                            <div className="mt-2 text-2xl font-black text-white">{item.value}</div>
                        </div>
                    ))}
                </div>

                <div className="px-6 pb-6">
                    <div className="overflow-hidden rounded-2xl border border-white/10">
                        <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-4 bg-white/[0.04] px-4 py-3 text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                            <span>{metric.columns?.[0] || 'Origem'}</span>
                            <span>{metric.columns?.[1] || 'Valor'}</span>
                            <span>{metric.columns?.[2] || 'Status'}</span>
                        </div>

                        <div className="divide-y divide-white/10">
                            {metric.rows?.map((row) => (
                                <div key={`${row.name}-${row.value}-${row.detail}`} className="grid grid-cols-[1.4fr_1fr_1fr] gap-4 px-4 py-4 text-sm">
                                    <div>
                                        <div className="font-bold text-white">{row.name}</div>
                                        {row.caption && <div className="mt-1 text-xs text-slate-500">{row.caption}</div>}
                                    </div>
                                    <div className="font-black text-white">{row.value}</div>
                                    <div className="text-slate-400">{row.detail}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
