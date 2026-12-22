import { describe, expect, it } from 'vitest'
import { env } from '../../config/env'

const get = (path: string, requester?: string) =>
  fetch(`${env.apiBaseUrl}/v1/users/${path}`, {
    headers: requester === undefined ? {} : { 'Requesting-User-Id': requester },
  })

describe('customer mock handlers', () => {
  it.each(['1000', '1000/loans'])('refuses %s without a requesting user, or for another one', async (path) => {
    expect((await get(path)).status).toBe(400)
    expect((await get(path, '1')).status).toBe(403)
  })

  it('does not know an unregistered user, who has no loans', async () => {
    expect((await get('5', '5')).status).toBe(404)
    expect(await (await get('5/loans', '5')).json()).toEqual([])
  })

  it.each(['1000/credit-decisions?amount=100', '1000/loans'])('refuses %s without a requesting user, or for another one', async (path) => {
    const send = (requester?: string) =>
      fetch(`${env.apiBaseUrl}/v1/users/${path}`, {
        method: path.endsWith('loans') ? 'POST' : 'GET',
        headers: requester === undefined ? {} : { 'Requesting-User-Id': requester },
      })

    expect((await send()).status).toBe(400)
    expect((await send('1')).status).toBe(403)
  })
})
