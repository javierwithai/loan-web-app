import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { env } from '../../../config/env'
import { exampleLoans, exampleUser } from '../../../mocks/fixtures/customer'
import { server } from '../../../mocks/server'
import { deferred } from '../../../test/deferred'
import { registerUser } from '../api/customer'
import { useCustomerData } from './useCustomerData'

const register = (id: number) =>
  registerUser({ id, firstName: 'Ana', lastName: 'García', age: '30', email: `ana${id}@example.com` })

describe('useCustomerData', () => {
  it('has nothing until a customer is asked for, and then shows the customer and the loans together', async () => {
    await register(1000)
    const view = renderHook(({ id }) => useCustomerData(id), { initialProps: { id: undefined as number | undefined } })
    expect(view.result.current.shown).toBeUndefined()

    view.rerender({ id: 1000 })

    await waitFor(() => expect(view.result.current.shown?.id).toBe(1000))
    expect(view.result.current.shown?.customer.data).toMatchObject({ id: 1000 })
    expect(view.result.current.shown?.loans.data).toHaveLength(exampleLoans.length)
  })

  it('keeps the last customer until the next has arrived', async () => {
    await register(1000)
    await register(1001)
    const gate = deferred<void>()
    server.use(
      http.get(`${env.apiBaseUrl}/v1/users/1001`, async () => {
        await gate.promise
        return HttpResponse.json({ ...exampleUser, id: 1001 })
      }),
    )
    const view = renderHook(({ id }) => useCustomerData(id), { initialProps: { id: 1000 } })
    await waitFor(() => expect(view.result.current.shown?.id).toBe(1000))

    view.rerender({ id: 1001 })
    expect(view.result.current.shown?.id).toBe(1000)
    gate.resolve()

    await waitFor(() => expect(view.result.current.shown?.id).toBe(1001))
  })

  it('keeps the sentence of what failed, for the customer or for the loans', async () => {
    server.use(http.get(`${env.apiBaseUrl}/v1/users/7`, () => HttpResponse.json({}, { status: 500 })))
    const view = renderHook(() => useCustomerData(7))

    await waitFor(() => expect(view.result.current.shown?.id).toBe(7))
    expect(view.result.current.shown?.customer.error).toBeTruthy()
    expect(view.result.current.shown?.customer.data).toBeUndefined()
  })

  it('asks for the loans again, and ignores the answer if another customer is shown by then', async () => {
    await register(1000)
    await register(1001)
    const view = renderHook(({ id }) => useCustomerData(id), { initialProps: { id: 1000 } })
    await waitFor(() => expect(view.result.current.shown?.id).toBe(1000))
    const gate = deferred<void>()
    server.use(
      http.get(`${env.apiBaseUrl}/v1/users/1000/loans`, async () => {
        await gate.promise
        return HttpResponse.json([])
      }),
    )

    act(() => view.result.current.reloadLoans(1000))
    view.rerender({ id: 1001 })
    await waitFor(() => expect(view.result.current.shown?.id).toBe(1001))
    gate.resolve()
    await new Promise((resolve) => setTimeout(resolve))

    expect(view.result.current.shown?.id).toBe(1001)
    expect(view.result.current.shown?.loans.data).toEqual([])

    // For the customer shown, the new answer replaces the loans.
    server.use(http.get(`${env.apiBaseUrl}/v1/users/1001/loans`, () => HttpResponse.json(exampleLoans)))
    act(() => view.result.current.reloadLoans(1001))
    await waitFor(() => expect(view.result.current.shown?.loans.data).toHaveLength(exampleLoans.length))
  })
})
