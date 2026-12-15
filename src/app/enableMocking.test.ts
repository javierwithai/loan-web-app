import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableMocking } from './enableMocking'

const start = vi.hoisted(() => vi.fn())
vi.mock('../mocks/browser', () => ({ worker: { start } }))

describe('enableMocking', () => {
  beforeEach(() => {
    start.mockClear()
  })

  it('starts the mock worker when enabled', async () => {
    await enableMocking(true)

    expect(start).toHaveBeenCalledWith({ onUnhandledFrame: 'bypass' })
  })

  it('does not start the worker when disabled', async () => {
    await enableMocking(false)

    expect(start).not.toHaveBeenCalled()
  })

  describe('with workers left over in the browser', () => {
    const registration = (script: string, state: 'active' | 'waiting' | 'installing') => ({
      active: null,
      waiting: null,
      installing: null,
      [state]: { scriptURL: `http://localhost/${script}` },
      unregister: vi.fn(async () => true),
    })

    const stubRegistrations = (registrations: ReturnType<typeof registration>[]) =>
      Object.defineProperty(navigator, 'serviceWorker', {
        configurable: true,
        value: { getRegistrations: async () => registrations },
      })

    afterEach(() => {
      Reflect.deleteProperty(navigator, 'serviceWorker')
    })

    it.each(['active', 'waiting', 'installing'] as const)(
      'removes an %s mock worker when disabled',
      async (state) => {
        const mock = registration('mockServiceWorker.js', state)
        stubRegistrations([mock])

        await enableMocking(false)

        expect(mock.unregister).toHaveBeenCalledOnce()
      },
    )

    it('leaves other workers alone', async () => {
      const other = registration('sw.js', 'active')
      stubRegistrations([other])

      await enableMocking(false)

      expect(other.unregister).not.toHaveBeenCalled()
    })

    it('keeps the mock worker while mocks are on', async () => {
      const mock = registration('mockServiceWorker.js', 'active')
      stubRegistrations([mock])

      await enableMocking(true)

      expect(mock.unregister).not.toHaveBeenCalled()
    })
  })
})
