import type { RequestHandler } from 'msw'
import { env } from '../../config/env'
import { createPaymentPlanHandlers } from './paymentPlans'

// Add one handler module per feature and spread it here.
export const handlers: RequestHandler[] = [...createPaymentPlanHandlers(env.apiBaseUrl)]
