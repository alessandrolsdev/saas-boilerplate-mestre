import { describe, expect, it } from 'vitest'
import { chatTenants } from './chatTenants'

describe('chatTenants', () => {
    it('maps public chatbot widgets to the expected organization slugs', () => {
        expect(chatTenants.saasmestre.slug).toBe('saasmestre')
        expect(chatTenants.beautyflow.slug).toBe('beautyflow')
        expect(chatTenants.gymflow.slug).toBe('gymflow')
        expect(chatTenants.financeflow.slug).toBe('financeflow')
        expect(chatTenants.lexflow.slug).toBe('lexflow')
        expect(chatTenants.terraforce.slug).toBe('terraforce')
        expect(chatTenants.bellapizza.slug).toBe('bellapizza')
    })

    it('defines prepared zero-cost answers for every chatbot widget', () => {
        Object.values(chatTenants).forEach((tenant) => {
            expect(tenant.suggestedQuestions.length).toBeGreaterThan(0)
            expect(tenant.preparedAnswers.length).toBeGreaterThan(0)
            expect(tenant.preparedAnswers[0]).toEqual(
                expect.objectContaining({
                    question: expect.any(String),
                    answer: expect.any(String),
                }),
            )
        })
    })

    it('defines admin insights for dashboard chatbots', () => {
        expect(chatTenants.beautyflow.adminSuggestedQuestions.length).toBeGreaterThan(0)
        expect(chatTenants.gymflow.adminSuggestedQuestions.length).toBeGreaterThan(0)
        expect(chatTenants.financeflow.adminSuggestedQuestions.length).toBeGreaterThan(0)
    })
})
