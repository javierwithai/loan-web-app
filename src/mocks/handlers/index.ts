import type { RequestHandler } from 'msw'
import { env } from '../../config/env'
import { createCustomerHandlers } from './customer'
import { createPaymentPlanHandlers } from './paymentPlans'
import { createQuoteHandlers } from './quotes'

// Add one handler module per feature and spread it here.
export const handlers: RequestHandler[] = [
  ...createPaymentPlanHandlers(env.apiBaseUrl),
  ...createQuoteHandlers(env.apiBaseUrl),
  ...createCustomerHandlers(env.apiBaseUrl),
]
