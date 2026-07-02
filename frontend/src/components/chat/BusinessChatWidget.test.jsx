import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import BusinessChatWidget from './BusinessChatWidget'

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
})
