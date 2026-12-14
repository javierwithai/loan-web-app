import type { NewPaymentPlan, PaymentPlan } from '../api/types'

export interface AmountRange {
  from: number
  to: number
}

export interface Comparison {
  /** Active plans with the same installments, frequency and APR. Undefined until those are valid. */
  sameTerms?: PaymentPlan[]
  /** Undefined until the draft has a valid amount range. */
  amounts?: {
    /** Active plans that accept some of the same amounts. */
    overlapping: PaymentPlan[]
    /** Amounts that no active plan accepts today. */
    newlyCovered: AmountRange[]
  }
}

function uncovered({ from, to }: AmountRange, plans: PaymentPlan[]): AmountRange[] {
  const gaps: AmountRange[] = []
  let next = from
  for (const plan of [...plans].sort((a, b) => a.minAmount - b.minAmount)) {
    if (plan.minAmount > next) {
      gaps.push({ from: next, to: plan.minAmount - 1 })
    }
    next = Math.max(next, plan.maxAmount + 1)
  }
  if (next <= to) {
    gaps.push({ from: next, to })
  }
  return gaps
}

export function comparePlan(
  draft: Partial<NewPaymentPlan>,
  activePlans: PaymentPlan[],
): Comparison {
  const { installments, frequency, aprBasisPoints, minAmount, maxAmount } = draft
  const comparison: Comparison = {}

  if (installments !== undefined && aprBasisPoints !== undefined) {
    comparison.sameTerms = activePlans.filter(
      (plan) =>
        plan.installments === installments &&
        plan.frequency === frequency &&
        plan.aprBasisPoints === aprBasisPoints,
    )
  }

  if (minAmount !== undefined && maxAmount !== undefined) {
    const overlapping = activePlans.filter(
      (plan) => plan.minAmount <= maxAmount && plan.maxAmount >= minAmount,
    )
    comparison.amounts = {
      overlapping,
      newlyCovered: uncovered({ from: minAmount, to: maxAmount }, overlapping),
    }
  }

  return comparison
}
