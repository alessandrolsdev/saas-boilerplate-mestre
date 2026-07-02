import { describe, expect, it } from 'vitest'
import { chatTenants } from './chatTenants'

describe('chatTenants', () => {
    it('maps BeautyFlow, GymFlow and FinanceFlow to the expected organization slugs', () => {
        expect(chatTenants.beautyflow.slug).toBe('beautyflow')
        expect(chatTenants.gymflow.slug).toBe('gymflow')
        expect(chatTenants.financeflow.slug).toBe('financeflow')
    })

    it('defines suggested questions for each public chatbot widget', () => {
        expect(chatTenants.beautyflow.suggestedQuestions.length).toBeGreaterThan(0)
        expect(chatTenants.gymflow.suggestedQuestions.length).toBeGreaterThan(0)
        expect(chatTenants.financeflow.suggestedQuestions.length).toBeGreaterThan(0)
    })
})
