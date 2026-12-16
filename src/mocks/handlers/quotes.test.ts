import { describe, expect, it } from 'vitest'
import { exampleQuote } from '../fixtures/quotes'
import { currentPlans } from './paymentPlans'

const url = 'https://api.example.test/loan-app/v1/quotes'

async function ask(query: string) {
  const response = await fetch(`${url}?${query}`)
  return { status: response.status, body: (await response.json()) as Record<string, unknown> }
}

// Checks the mock against the backend spec's examples.
describe('quote mock', () => {
  it('answers the example of the spec', async () => {
    const { status, body } = await ask('amount=30000&plan=MONTHS_3&startDate=2026-03-20')

    expect(status).toBe(200)
    expect(body).toEqual(exampleQuote)
  })

  it('finds the plan whatever the case and answers its real code', async () => {
    const { status, body } = await ask('amount=20000&plan=pay_in_4')

    expect(status).toBe(200)
    expect(body).toMatchObject({ plan: 'PAY_IN_4', amount: 20000, notices: [] })
  })

  it('refuses everything it cannot read, all at once', async () => {
    const { status, body } = await ask('amount=abc&startDate=tomorrow')

    expect(status).toBe(400)
    expect(body.errors).toMatchObject([
      { field: 'amount', code: 'NOT_A_NUMBER' },
      { field: 'plan', code: 'REQUIRED' },
      { field: 'startDate', code: 'INVALID' },
    ])
  })

  it('refuses a missing amount', async () => {
    const { body } = await ask('plan=PAY_IN_4')

    expect(body.errors).toMatchObject([{ field: 'amount', code: 'REQUIRED' }])
  })

  it('refuses an amount that is not greater than 0', async () => {
    const { status, body } = await ask('amount=0&plan=PAY_IN_4')

    expect(status).toBe(400)
    expect(body.errors).toMatchObject([{ field: 'amount', code: 'NOT_GREATER_THAN' }])
  })

  it('reports a plan that does not exist', async () => {
    const { status, body } = await ask('amount=20000&plan=NOPE')

    expect(status).toBe(404)
    expect(body).toMatchObject({ code: 'PLAN_NOT_FOUND', detail: 'We could not find that payment plan.' })
  })

  it('reports a retired plan', async () => {
    const plan = currentPlans().find((candidate) => candidate.code === 'PAY_IN_4')!
    plan.status = 'RETIRED'

    const { status, body } = await ask('amount=20000&plan=PAY_IN_4')

    expect(status).toBe(422)
    expect(body).toMatchObject({ code: 'PLAN_RETIRED', detail: 'This plan is not offered any more.' })
  })

  it.each(['4999', '100001'])('reports the limits of the plan for %s', async (amount) => {
    const { status, body } = await ask(`amount=${amount}&plan=PAY_IN_4`)

    expect(status).toBe(422)
    expect(body).toMatchObject({
      code: 'AMOUNT_NOT_ALLOWED_FOR_PLAN',
      detail: 'This plan accepts purchases from $50.00 to $1,000.00.',
      params: { minAmount: 5000, maxAmount: 100000 },
    })
  })
})
