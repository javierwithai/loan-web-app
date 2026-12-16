import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../../shared/api/client'
import { quoteWithInterest } from '../../../mocks/fixtures/quotes'
import { deferred } from '../../../test/deferred'
import { getQuote } from '../api/quotes'
import type { Quote } from '../api/types'
import { useQuote } from './useQuote'

// The network is not the point here: the order in which answers arrive is.
vi.mock('../api/quotes', () => ({ getQuote: vi.fn() }))

function pending() {
  const answer = deferred<Quote>()
  vi.mocked(getQuote).mockReturnValueOnce(answer.promise)
  return answer
}

describe('useQuote', () => {
  it('starts idle', () => {
    const { result } = renderHook(() => useQuote())

    expect(result.current.loading).toBe(false)
    expect(result.current.quote).toBeUndefined()
    expect(result.current.error).toBeUndefined()
  })

  it('is loading until the quote arrives', async () => {
    const answer = pending()
    const { result } = renderHook(() => useQuote())

    act(() => result.current.request({ amount: 1 }))
    expect(result.current.loading).toBe(true)
    await act(async () => answer.resolve(quoteWithInterest))

    expect(result.current).toMatchObject({ loading: false, quote: quoteWithInterest })
  })

  it('keeps the error of a refused request', async () => {
    const answer = pending()
    const { result } = renderHook(() => useQuote())

    act(() => result.current.request({ amount: 1 }))
    const refusal = new ApiError(404, 'PLAN_NOT_FOUND', 'We could not find that payment plan.')
    await act(async () => answer.reject(refusal))

    expect(result.current.error).toBe(refusal)
    expect(result.current.loading).toBe(false)
  })

  it('cancels the request a newer one replaces, and ignores its answer', async () => {
    const first = pending()
    const second = pending()
    const { result } = renderHook(() => useQuote())

    act(() => result.current.request({ amount: 1 }))
    act(() => result.current.request({ amount: 2 }))
    expect(vi.mocked(getQuote).mock.calls[0][1]?.aborted).toBe(true)
    await act(async () => second.resolve({ ...quoteWithInterest, plan: 'NEW' }))
    await act(async () => first.resolve({ ...quoteWithInterest, plan: 'OLD' }))

    expect(result.current.quote?.plan).toBe('NEW')
  })

  it('ignores an old error', async () => {
    const first = pending()
    const second = pending()
    const { result } = renderHook(() => useQuote())

    act(() => result.current.request({ amount: 1 }))
    act(() => result.current.request({ amount: 2 }))
    await act(async () => second.resolve(quoteWithInterest))
    await act(async () => first.reject(new ApiError(0, 'NETWORK', 'Down.')))

    expect(result.current.error).toBeUndefined()
  })

  it('cancels the request when it is gone', () => {
    pending()
    const { result, unmount } = renderHook(() => useQuote())

    act(() => result.current.request({ amount: 1 }))
    unmount()

    expect(vi.mocked(getQuote).mock.calls[0][1]?.aborted).toBe(true)
  })

  it('keeps the last quote while another one is asked for, and counts every answer', async () => {
    const first = pending()
    const second = pending()
    const { result } = renderHook(() => useQuote())

    act(() => result.current.request({ amount: 1 }))
    await act(async () => first.resolve(quoteWithInterest))
    expect(result.current.answers).toBe(1)

    act(() => result.current.request({ amount: 2 }))
    expect(result.current).toMatchObject({ loading: true, quote: quoteWithInterest })
    await act(async () => second.resolve(quoteWithInterest))

    expect(result.current.answers).toBe(2)
  })

  it('drops the last quote when the next request is refused', async () => {
    const first = pending()
    const second = pending()
    const { result } = renderHook(() => useQuote())
    act(() => result.current.request({ amount: 1 }))
    await act(async () => first.resolve(quoteWithInterest))

    act(() => result.current.request({ amount: 2 }))
    await act(async () => second.reject(new ApiError(404, 'PLAN_NOT_FOUND', 'Not found.')))

    expect(result.current.quote).toBeUndefined()
    expect(result.current.error?.code).toBe('PLAN_NOT_FOUND')
  })

  it('forgets the quote and stops the request on reset', async () => {
    const first = pending()
    const second = pending()
    const { result } = renderHook(() => useQuote())
    act(() => result.current.request({ amount: 1 }))
    await act(async () => first.resolve(quoteWithInterest))
    act(() => result.current.request({ amount: 2 }))

    act(() => result.current.reset())
    await act(async () => second.resolve({ ...quoteWithInterest, plan: 'LATE' }))

    expect(result.current).toMatchObject({ loading: false, quote: undefined, error: undefined })
    expect(vi.mocked(getQuote).mock.calls[1][1]?.aborted).toBe(true)
  })
})
