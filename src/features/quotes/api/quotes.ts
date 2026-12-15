import { apiRequest } from '../../../shared/api/client'
import type { Quote, QuoteQuery } from './types'

export function getQuote({ amount, plan, startDate }: QuoteQuery, signal?: AbortSignal): Promise<Quote> {
  const params = new URLSearchParams()
  if (amount !== undefined) {
    params.set('amount', String(amount))
  }
  if (plan !== undefined) {
    params.set('plan', plan)
  }
  if (startDate !== undefined) {
    params.set('startDate', startDate)
  }
  // The endpoint is public: no operator.
  return apiRequest(`/v1/quotes?${params.toString()}`, { signal })
}
