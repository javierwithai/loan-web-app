import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '../../../mocks/server'
import { getQuote } from './quotes'

const url = 'https://api.example.test/loan-app/v1/quotes'

describe('getQuote', () => {
  it('sends only what it is given, with no operator', async () => {
    let received: Request | undefined
    server.use(
      http.get(url, ({ request }) => {
        received = request
        return HttpResponse.json({})
      }),
    )

    await getQuote({ amount: 30000, plan: 'MONTHS_3', startDate: '2026-03-20' })
    expect(new URL(received!.url).search).toBe('?amount=30000&plan=MONTHS_3&startDate=2026-03-20')
    expect(received!.headers.has('Requesting-User-Id')).toBe(false)

    await getQuote({ amount: 'abc' })
    expect(new URL(received!.url).search).toBe('?amount=abc')

    await getQuote({ plan: 'MONTHS_3' })
    expect(new URL(received!.url).search).toBe('?plan=MONTHS_3')
  })
})
