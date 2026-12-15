import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { server } from '../../mocks/server'
import { apiRequest } from './client'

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

  it('reads Problem Details errors', async () => {
    const errors = [{ field: 'name', code: 'INVALID', message: 'Must not be blank.' }]
    server.use(
      http.get(url, () =>
        HttpResponse.json(
          { code: 'VALIDATION_FAILED', detail: 'The request has 1 invalid field.', errors },
          { status: 400 },
        ),
      ),
    )

    await expect(apiRequest('/thing')).rejects.toMatchObject({
      status: 400,
      code: 'VALIDATION_FAILED',
      message: 'The request has 1 invalid field.',
      errors,
      explanation: 'The request has 1 invalid field. name: Must not be blank.',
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
