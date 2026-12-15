import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { resetPlans } from '../mocks/handlers/paymentPlans'
import { server } from '../mocks/server'

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})

afterEach(() => {
  cleanup()
  server.resetHandlers()
  server.events.removeAllListeners()
  resetPlans()
  vi.restoreAllMocks()
})

afterAll(() => {
  server.close()
})
