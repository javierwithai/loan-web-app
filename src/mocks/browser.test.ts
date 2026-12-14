import { describe, expect, it, vi } from 'vitest'
import { worker } from './browser'

vi.mock('msw/browser', () => ({ setupWorker: vi.fn(() => ({ start: vi.fn() })) }))

describe('mock worker', () => {
  it('is created', () => {
    expect(worker.start).toBeDefined()
  })
})
