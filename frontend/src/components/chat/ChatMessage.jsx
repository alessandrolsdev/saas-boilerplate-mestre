import ChatSources from './ChatSources'

export default function ChatMessage({ message, accentColor }) {
    const isUser = message.role === 'user'

    return (
        <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
            <div
                className={`max-w-[86%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${isUser
                    ? 'text-white'
                    : 'border border-slate-200 bg-white text-slate-800'
                    }`}
                style={isUser ? { backgroundColor: accentColor } : undefined}
            >
                <div className="whitespace-pre-wrap">{message.content}</div>
                {!isUser && <ChatSources sources={message.sources} />}
            </div>
        </div>
    )
}
