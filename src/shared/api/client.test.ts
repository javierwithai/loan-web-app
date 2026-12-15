import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { fieldProblems, problems, validationFailed } from '../../mocks/fixtures/problems'
import { problemResponse } from '../../mocks/handlers/paymentPlans'
import { server } from '../../mocks/server'
import { apiRequest, type ApiError } from './client'

const url = 'https://api.example.test/loan-app/thing'

function capture() {
  const requests: Request[] = []
  server.use(
    http.all(url, ({ request }) => {
      requests.push(request.clone())
      return HttpResponse.json({ ok: true })
    }),
  )
  return requests
}

describe('apiRequest', () => {
  it('sends the cookie and no operator header for public requests', async () => {
    const requests = capture()
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    await expect(apiRequest('/thing')).resolves.toEqual({ ok: true })

    expect(fetchSpy).toHaveBeenCalledWith(url, expect.objectContaining({ credentials: 'include' }))

    expect(requests[0].method).toBe('GET')
    expect(requests[0].headers.has('Requesting-User-Id')).toBe(false)
    expect(requests[0].headers.has('Content-Type')).toBe(false)
  })

  it('sends a JSON body and the stand-in operator header', async () => {
    const requests = capture()

    await apiRequest('/thing', { method: 'POST', body: { a: 1 }, asOperator: true })

    expect(requests[0].headers.get('Requesting-User-Id')).toBe('1')
    expect(requests[0].headers.get('Content-Type')).toBe('application/json')
    await expect(requests[0].json()).resolves.toEqual({ a: 1 })
  })

  it('reads the backend sentences from a Problem Details error', async () => {
    server.use(
      http.get(url, () =>
        problemResponse(
          validationFailed(fieldProblems.aprOutOfRange, fieldProblems.maxAmountNotGreater),
        ),
      ),
    )

    await expect(apiRequest('/thing')).rejects.toMatchObject({
      status: 400,
      code: 'VALIDATION_FAILED',
      message: 'Please correct 2 fields.',
      errors: [fieldProblems.aprOutOfRange, fieldProblems.maxAmountNotGreater],
      explanation:
        'The interest rate must be between 0% and 36%. The maximum purchase must be greater than the minimum purchase.',
    })
  })

  it('keeps the limits the backend sends, without using them', async () => {
    server.use(http.get(url, () => problemResponse(validationFailed(fieldProblems.aprOutOfRange))))

    const error = await apiRequest('/thing').catch((caught: unknown) => caught as ApiError)

    expect((error as ApiError).errors[0].params).toEqual({ min: 0, max: 3600 })
  })

  it('explains a whole error with its detail', async () => {
    server.use(http.get(url, () => problemResponse(problems.forbidden)))

    await expect(apiRequest('/thing')).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
      explanation: 'You do not have permission to do this.',
    })
  })

  it.each([
    ['not JSON', new HttpResponse('<html></html>', { status: 401 })],
    ['JSON null', HttpResponse.json(null, { status: 401 })],
  ])('copes with an error body that is %s', async (_, response) => {
    server.use(http.get(url, () => response))

    await expect(apiRequest('/thing')).rejects.toMatchObject({
      status: 401,
      code: 'UNKNOWN',
      message: 'The request failed (HTTP 401).',
      errors: [],
    })
  })

  it('reports a network failure', async () => {
    server.use(http.get(url, () => HttpResponse.error()))

    await expect(apiRequest('/thing')).rejects.toMatchObject({ status: 0, code: 'NETWORK' })
  })
})
