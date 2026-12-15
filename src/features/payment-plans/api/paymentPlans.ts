import { apiRequest } from '../../../shared/api/client'
import type { CreatePlanRequest, PaymentPlan } from './types'

const PATH = '/v1/payment-plans'

export interface PlanQuery {
  includeRetired?: boolean
  /** Cents, or what the user typed if it cannot be converted. */
  amount?: number | string
}

export function listPlans(
  { includeRetired, amount }: PlanQuery,
  signal?: AbortSignal,
): Promise<PaymentPlan[]> {
  const params = new URLSearchParams()
  if (includeRetired) {
    params.set('status', 'ALL')
  }
  if (amount !== undefined) {
    params.set('amount', String(amount))
  }
  const query = params.size > 0 ? `?${params.toString()}` : ''
  return apiRequest(`${PATH}${query}`, { asOperator: includeRetired, signal })
}

export function createPlan(plan: CreatePlanRequest): Promise<PaymentPlan> {
  return apiRequest(PATH, { method: 'POST', body: plan, asOperator: true })
}

export function retirePlan(id: number): Promise<PaymentPlan> {
  return apiRequest(`${PATH}/${id}`, {
    method: 'PATCH',
    body: { status: 'RETIRED' },
    asOperator: true,
  })
}
