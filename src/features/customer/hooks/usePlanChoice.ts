import { useState } from 'react'
import { useLatestRequest } from '../../../shared/hooks/useLatestRequest'
import { listPlans, type PaymentPlan } from '../../payment-plans'
import { useQuote } from '../../quotes'

/** The plans the backend offers for an amount, and the quote of the one selected. */
export function usePlanChoice() {
  const plans = useLatestRequest(listPlans)
  const quote = useQuote()
  const [asked, setAsked] = useState<number | string>()
  const [selected, setSelected] = useState<string>()

  function ask(amount: number | string | undefined) {
    reset()
    setAsked(amount)
    plans.run({ amount })
  }

  function select(plan: PaymentPlan) {
    setSelected(plan.code)
    quote.request({ amount: asked, plan: plan.code })
  }

  function reset() {
    plans.reset()
    quote.reset()
    setSelected(undefined)
  }

  return { plans, quote, selected, ask, select, reset }
}

export type PlanChoice = ReturnType<typeof usePlanChoice>
