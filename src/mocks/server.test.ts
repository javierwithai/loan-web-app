import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { server } from './server'

describe('mock server', () => {
  it('answers mocked requests', async () => {
    server.use(http.get('https://api.example.test/ping', () => HttpResponse.json({ ok: true })))

    const response = await fetch('https://api.example.test/ping')

    await expect(response.json()).resolves.toEqual({ ok: true })
  })

  it('rejects requests that are not mocked', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    await expect(fetch('https://api.example.test/unmocked')).rejects.toThrow()
  })
})
