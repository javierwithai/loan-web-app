import type { RequestHandler } from 'msw'
import { paymentPlanHandlers } from './paymentPlans'

// Add one handler module per feature and spread it here.
export const handlers: RequestHandler[] = [...paymentPlanHandlers]
