import { beforeEach, describe, expect, it, vi } from 'vitest'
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

  it('does nothing when disabled', async () => {
    await enableMocking(false)

    expect(start).not.toHaveBeenCalled()
  })
})
