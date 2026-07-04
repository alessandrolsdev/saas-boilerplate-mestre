import { useState } from 'react'
import { MessageCircle, X } from 'lucide-react'
import ChatPanel from './ChatPanel'
import { chatTenants } from '@/config/chatTenants'

export default function BusinessChatWidget({ tenant: tenantSlug, context = 'public' }) {
    const tenant = chatTenants[tenantSlug]
    const [isOpen, setIsOpen] = useState(false)

    if (!tenant) return null

    return (
        <>
            {isOpen && <ChatPanel tenant={tenant} context={context} onClose={() => setIsOpen(false)} />}
            <button
                type="button"
                onClick={() => setIsOpen((current) => !current)}
                className="fixed bottom-6 right-6 z-[90] inline-flex h-14 w-14 items-center justify-center rounded-full text-white shadow-2xl transition-transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-white/60"
                style={{ backgroundColor: tenant.color }}
                aria-label={isOpen ? 'Fechar chat' : `Abrir chat ${tenant.product}`}
            >
                {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
            </button>
        </>
    )
}
