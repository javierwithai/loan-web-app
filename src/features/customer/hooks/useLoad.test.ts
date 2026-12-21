import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { deferred } from '../../../test/deferred'
import { useLoad } from './useLoad'

describe('useLoad', () => {
  it.each(['resolve', 'reject'] as const)('stops the request and ignores a late %s once it is gone', async (outcome) => {
    const answer = deferred<string>()
    const signals: AbortSignal[] = []
    const load = (signal: AbortSignal) => {
      signals.push(signal)
      return answer.promise
    }
    const view = renderHook(() => useLoad(load))

    view.unmount()
    await act(async () => {
      if (outcome === 'resolve') {
        answer.resolve('late')
      } else {
        answer.reject(new Error('late'))
      }
    })

    expect(signals.map((signal) => signal.aborted)).toEqual([true])
    expect(view.result.current).toEqual({ reload: expect.any(Function) })
  })
})
