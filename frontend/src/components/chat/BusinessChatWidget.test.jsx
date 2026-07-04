import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import BusinessChatWidget from './BusinessChatWidget'

afterEach(() => {
    vi.restoreAllMocks()
    cleanup()
})

describe('BusinessChatWidget', () => {
    it.each([
        ['beautyflow', 'BeautyFlow', 'Bella'],
        ['gymflow', 'GymFlow', 'Coach'],
        ['financeflow', 'FinanceFlow', 'Mestre'],
    ])('renders tenant-aware widget for %s', async (tenant, product, assistantName) => {
        const user = userEvent.setup()
        render(<BusinessChatWidget tenant={tenant} />)

        await user.click(screen.getByLabelText(`Abrir chat ${product}`))

        expect(screen.getByText(product)).toBeInTheDocument()
        expect(screen.getByText(assistantName)).toBeInTheDocument()
    })

    it('answers prepared questions locally without calling the API', async () => {
        const fetchMock = vi.spyOn(globalThis, 'fetch')
        const user = userEvent.setup()
        render(<BusinessChatWidget tenant="beautyflow" />)

        await user.click(screen.getByLabelText('Abrir chat BeautyFlow'))
        await user.click(screen.getByRole('button', { name: 'Quais planos a BeautyFlow oferece?' }))

        expect(screen.getByText(/Autônomo por R\$ 49/)).toBeInTheDocument()
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it('does not render the lead form until an action is selected', async () => {
        const user = userEvent.setup()
        render(<BusinessChatWidget tenant="gymflow" />)

        await user.click(screen.getByLabelText('Abrir chat GymFlow'))

        expect(screen.queryByRole('button', { name: 'Registrar lead' })).not.toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Lead' })).toBeInTheDocument()
    })
})
