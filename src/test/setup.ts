// First: React looks for animation events as it loads.
import { animations } from './animations'
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { resetLoans } from '../mocks/handlers/customer'
import { resetPlans } from '../mocks/handlers/paymentPlans'
import { server } from '../mocks/server'

// jsdom has the dialog element but not the methods that open and close it.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true
}
HTMLDialogElement.prototype.close = function () {
  this.open = false
  this.dispatchEvent(new Event('close'))
}

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})

afterEach(() => {
  cleanup()
  server.resetHandlers()
  server.events.removeAllListeners()
  resetPlans()
  resetLoans()
  animations.held = false
  vi.restoreAllMocks()
})

afterAll(() => {
  server.close()
})
