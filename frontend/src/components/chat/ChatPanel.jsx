import { useMemo, useRef, useState } from 'react'
import { RefreshCcw, Send, WifiOff } from 'lucide-react'
import ChatActionCard from './ChatActionCard'
import ChatMessage from './ChatMessage'
import { streamChat } from '@/services/chatApi'

function createId() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID()
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export default function ChatPanel({ tenant, onClose }) {
    const [conversationId, setConversationId] = useState(null)
    const [input, setInput] = useState('')
    const [messages, setMessages] = useState([
        { id: createId(), role: 'assistant', content: tenant.welcomeMessage, sources: [] },
    ])
    const [isStreaming, setIsStreaming] = useState(false)
    const [error, setError] = useState('')
    const assistantMessageId = useRef(null)

    const suggestedQuestions = useMemo(() => tenant.suggestedQuestions || [], [tenant])

    const resetConversation = () => {
        setConversationId(null)
        setInput('')
        setError('')
        setMessages([{ id: createId(), role: 'assistant', content: tenant.welcomeMessage, sources: [] }])
    }

    const appendAssistantText = (content) => {
        setMessages((current) => current.map((message) => {
            if (message.id !== assistantMessageId.current) return message
            return { ...message, content: `${message.content}${content}` }
        }))
    }

    const attachSources = (sources) => {
        setMessages((current) => current.map((message) => {
            if (message.id !== assistantMessageId.current) return message
            return { ...message, sources }
        }))
    }

    const sendMessage = async (text, displayText = text) => {
        const trimmed = text.trim()
        if (!trimmed || isStreaming) return

        const userMessage = { id: createId(), role: 'user', content: displayText, sources: [] }
        const assistantMessage = { id: createId(), role: 'assistant', content: '', sources: [] }
        assistantMessageId.current = assistantMessage.id
        setMessages((current) => [...current, userMessage, assistantMessage])
        setInput('')
        setError('')
        setIsStreaming(true)

        try {
            await streamChat(
                {
                    organization_slug: tenant.slug,
                    conversation_id: conversationId,
                    message: trimmed,
                },
                {
                    onEvent: (event, data) => {
                        if (event === 'meta') setConversationId(data.conversation_id)
                        if (event === 'text') appendAssistantText(data.content)
                        if (event === 'sources') attachSources(data.sources || [])
                        if (event === 'error') setError(data.message)
                    },
                },
            )
        } catch (requestError) {
            setError(requestError.message)
        } finally {
            setIsStreaming(false)
        }
    }

    const handleAction = (type, payload) => {
        const label = type === 'schedule_demo'
            ? 'Solicitei uma demonstração.'
            : type === 'request_human_support'
                ? 'Pedi atendimento humano.'
                : 'Enviei meus dados com consentimento.'
        sendMessage(`ACTION:${type} ${JSON.stringify(payload)}`, label)
    }

    return (
        <section className="fixed bottom-24 right-4 z-[80] flex h-[min(760px,calc(100vh-7rem))] w-[min(420px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-white/30 bg-slate-50 shadow-2xl">
            <header className="flex items-center justify-between px-4 py-3 text-white" style={{ backgroundColor: tenant.color }}>
                <div>
                    <div className="text-sm font-semibold">{tenant.assistantName}</div>
                    <div className="text-xs text-white/80">{tenant.product}</div>
                </div>
                <div className="flex items-center gap-1">
                    <button type="button" onClick={resetConversation} className="rounded-lg p-2 hover:bg-white/10" aria-label="Reiniciar conversa">
                        <RefreshCcw className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={onClose} className="rounded-lg px-2 py-1 text-sm font-semibold hover:bg-white/10" aria-label="Fechar chat">
                        Fechar
                    </button>
                </div>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
                {messages.map((message) => (
                    <ChatMessage key={message.id} message={message} accentColor={tenant.color} />
                ))}

                <div className="flex flex-wrap gap-2">
                    {suggestedQuestions.map((question) => (
                        <button
                            key={question}
                            type="button"
                            onClick={() => sendMessage(question)}
                            className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:border-slate-300"
                        >
                            {question}
                        </button>
                    ))}
                </div>

                <ChatActionCard accentColor={tenant.color} onAction={handleAction} />

                {error && (
                    <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                        <WifiOff className="h-4 w-4" />
                        {error}
                    </div>
                )}
            </div>

            <form
                className="flex gap-2 border-t border-slate-200 bg-white p-3"
                onSubmit={(event) => {
                    event.preventDefault()
                    sendMessage(input)
                }}
            >
                <input
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder="Digite sua mensagem"
                    disabled={isStreaming}
                />
                <button
                    type="submit"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white disabled:opacity-50"
                    style={{ backgroundColor: tenant.color }}
                    disabled={isStreaming || !input.trim()}
                    aria-label="Enviar mensagem"
                >
                    <Send className="h-4 w-4" />
                </button>
            </form>
        </section>
    )
}
