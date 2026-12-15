import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../../shared/api/client'
import { deferred } from '../../../test/deferred'
import { listPlans } from '../api/paymentPlans'
import type { PaymentPlan } from '../api/types'
import { usePlans } from './usePlans'

vi.mock('../api/paymentPlans', () => ({ listPlans: vi.fn() }))

describe('usePlans', () => {
  const answers: ReturnType<typeof deferred<PaymentPlan[]>>[] = []

  beforeEach(() => {
    answers.length = 0
    vi.mocked(listPlans).mockImplementation(() => {
      const answer = deferred<PaymentPlan[]>()
      answers.push(answer)
      return answer.promise
    })
  })

  it('ignores the answers to outdated queries', async () => {
    const { result, rerender } = renderHook(({ revision }) => usePlans(false, undefined, revision), {
      initialProps: { revision: 0 },
    })
    rerender({ revision: 1 })
    rerender({ revision: 2 })

    await act(async () => {
      answers[2].resolve([])
      answers[0].resolve([{ code: 'OLD' } as PaymentPlan])
      answers[1].reject(new Error('old failure'))
    })

    await waitFor(() => expect(result.current).toEqual({ loading: false, plans: [] }))
  })

  it('reports a failure', async () => {
    const { result } = renderHook(() => usePlans(false, undefined, 0))

    await act(async () => answers[0].reject(new ApiError(500, 'UNKNOWN', 'Nope.')))

    expect(result.current).toEqual({ loading: false, error: 'Nope.' })
  })
})
