import { useEffect, useState } from 'react'
import { listPlans } from '../api/paymentPlans'
import type { ApiError } from '../../../shared/api/client'
import type { PaymentPlan } from '../api/types'

export interface PlansState {
  loading: boolean
  plans?: PaymentPlan[]
  error?: string
}

interface Result {
  key: string
  plans?: PaymentPlan[]
  error?: string
}

/** Loads plans. Change `revision` to load them again. */
export function usePlans(
  includeRetired: boolean,
  amount: number | string | undefined,
  revision: number,
): PlansState {
  const key = `${includeRetired}|${amount}|${revision}`
  const [result, setResult] = useState<Result>()

  useEffect(() => {
    const controller = new AbortController()
    // An answer to an outdated query is ignored.
    const store = (next: Result) => {
      if (!controller.signal.aborted) {
        setResult(next)
      }
    }
    listPlans({ includeRetired, amount }, controller.signal).then(
      (plans) => store({ key, plans }),
      (error: ApiError) => store({ key, error: error.explanation }),
    )
    return () => controller.abort()
  }, [includeRetired, amount, key])

  return result?.key === key
    ? { loading: false, plans: result.plans, error: result.error }
    : { loading: true }
}
