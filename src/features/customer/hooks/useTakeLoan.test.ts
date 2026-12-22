import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { env } from '../../../config/env'
import { createLoan } from '../api/customer'
import { useTakeLoan } from './useTakeLoan'

vi.mock('../api/customer', () => ({ createLoan: vi.fn() }))

describe('useTakeLoan', () => {
  it('sends a merchant id that is not a number as it is configured', async () => {
    const configured = env.defaultMerchantId
    env.defaultMerchantId = 'abc'
    const view = renderHook(() => useTakeLoan(1000, vi.fn(), vi.fn()))

    await act(() => view.result.current.take('100', 'MONTHS_3'))

    env.defaultMerchantId = configured
    expect(vi.mocked(createLoan).mock.calls[0][1].merchantId).toBe('abc')
  })
})
