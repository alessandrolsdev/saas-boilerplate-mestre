import { API_BASE_URL } from './api'

function parseSseBlock(block) {
    const lines = block.split('\n')
    let event = 'message'
    const dataLines = []

    for (const line of lines) {
        if (line.startsWith('event:')) {
            event = line.slice(6).trim()
        } else if (line.startsWith('data:')) {
            dataLines.push(line.slice(5).trim())
        }
    }

    if (!dataLines.length) {
        return null
    }

    return {
        event,
        data: JSON.parse(dataLines.join('\n')),
    }
}

async function readError(response) {
    try {
        const data = await response.json()
        return data.detail || 'Falha ao enviar mensagem.'
    } catch {
        return 'Falha ao enviar mensagem.'
    }
}

export async function streamChat(payload, handlers) {
    const response = await fetch(`${API_BASE_URL}/chat/stream`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    })

    if (!response.ok || !response.body) {
        throw new Error(await readError(response))
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const blocks = buffer.split('\n\n')
        buffer = blocks.pop() || ''

        for (const block of blocks) {
            const parsed = parseSseBlock(block)
            if (!parsed) continue
            handlers.onEvent?.(parsed.event, parsed.data)
        }
    }

    if (buffer.trim()) {
        const parsed = parseSseBlock(buffer)
        if (parsed) {
            handlers.onEvent?.(parsed.event, parsed.data)
        }
    }
}
