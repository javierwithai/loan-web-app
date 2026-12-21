import { describe, expect, it, vi } from 'vitest'
import { env } from '../../../config/env'
import { problems } from '../../../mocks/fixtures/problems'
import { server } from '../../../mocks/server'
import { createLoan, getCreditDecision } from './customer'

const loan = { merchantId: 1, amount: '30000', plan: 'MONTHS_3' }

describe('customer requests', () => {
  it('leaves an empty amount out of the decision', async () => {
    const urls: string[] = []
    server.events.on('request:start', ({ request }) => {
      urls.push(new URL(request.url).search)
    })

    await expect(getCreditDecision(undefined)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' })
    await getCreditDecision('10')

    expect(urls).toEqual(['', '?amount=10'])
  })

  it('takes a loan once for each key', async () => {
    await expect(createLoan(loan, 'a')).resolves.toMatchObject({ id: 3, amount: 30000, plan: 'MONTHS_3' })

    await expect(createLoan(loan, 'a')).rejects.toMatchObject({ code: problems.operationAlreadyPerformed.code })
  })

  it('is refused like the real backend refuses it', async () => {
    await expect(createLoan({ ...loan, amount: 'abc' }, 'a')).rejects.toMatchObject({ code: 'VALIDATION_FAILED' })
    await expect(createLoan({ ...loan, plan: 'NONE' }, 'a')).rejects.toMatchObject({ code: 'PLAN_NOT_FOUND' })
  })

  it('is refused for someone who is not the user of the path', async () => {
    vi.spyOn(env, 'devCustomerId', 'get').mockReturnValue('2')

    await expect(getCreditDecision(100)).rejects.toMatchObject({ code: 'FORBIDDEN' })
    await expect(createLoan(loan, 'a')).rejects.toMatchObject({ code: 'FORBIDDEN' })
  })
})
