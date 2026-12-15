import { listPlans, type PaymentPlan } from '../../payment-plans'
import { useLatestRequest } from '../../../shared/hooks/useLatestRequest'

// The backend answers with the plans that are valid for the amount, or all of them if there is none.
function listOptions(amount: number | string | undefined, signal: AbortSignal): Promise<PaymentPlan[]> {
  return listPlans({ amount }, signal)
}

/** Asks which plans the backend offers for a purchase amount. */
export function usePlanOptions() {
  const { loading, data, error, run } = useLatestRequest(listOptions)
  return { loading, plans: data, error, request: run }
}
