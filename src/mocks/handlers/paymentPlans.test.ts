import { describe, expect, it } from 'vitest'

const url = 'https://api.example.test/affirm-app/v1/payment-plans'
const operator = { 'Requesting-Operator-Id': '1' }

async function codes(query = '', headers: Record<string, string> = {}) {
  const response = await fetch(`${url}${query}`, { headers })
  const plans = (await response.json()) as { code: string }[]
  return plans.map((plan) => plan.code)
}

function retire(id: number, headers: Record<string, string> = operator) {
  return fetch(`${url}/${id}`, { method: 'PATCH', headers, body: '{"status":"RETIRED"}' })
}

function create(code: string, headers: Record<string, string> = operator) {
  return fetch(url, { method: 'POST', headers, body: JSON.stringify({ code }) })
}

// Checks the mock against the backend spec's examples.
describe('payment plan mock', () => {
  it('lists active plans ordered by code', async () => {
    await expect(codes()).resolves.toEqual(['MONTHS_12', 'MONTHS_3', 'MONTHS_6', 'PAY_IN_4'])
  })

  it.each([
    [15000, ['MONTHS_3', 'PAY_IN_4']],
    [5000, ['PAY_IN_4']],
    [100001, ['MONTHS_12', 'MONTHS_3', 'MONTHS_6']],
    [4999, []],
  ])('filters by amount %i, limits included', async (amount, expected) => {
    await expect(codes(`?amount=${amount}`)).resolves.toEqual(expected)
  })

  it('includes retired plans only for an operator who asks', async () => {
    await retire(2)

    await expect(codes()).resolves.not.toContain('MONTHS_3')
    await expect(codes('?status=ALL', operator)).resolves.toContain('MONTHS_3')
  })

  it.each([
    ['no header', {}, 400],
    ['another user', { 'Requesting-Operator-Id': '7' }, 403],
  ])('rejects operator requests with %s', async (_, headers, status) => {
    await expect(fetch(`${url}?status=ALL`, { headers })).resolves.toHaveProperty('status', status)
    await expect(create('NEW', headers)).resolves.toHaveProperty('status', status)
    await expect(retire(1, headers)).resolves.toHaveProperty('status', status)
  })

  it('creates a plan once per code', async () => {
    await expect(create('NEW')).resolves.toHaveProperty('status', 201)
    await expect(create('NEW')).resolves.toHaveProperty('status', 409)
  })

  it('retires a plan once, and reports a missing one', async () => {
    await expect(retire(1)).resolves.toHaveProperty('status', 200)
    await expect(retire(1)).resolves.toHaveProperty('status', 409)
    await expect(retire(99)).resolves.toHaveProperty('status', 404)
  })
})
