import { Card } from '../../../shared/components/Card/Card'
import { Message } from '../../../shared/components/Message/Message'
import type { NewPaymentPlan, PaymentPlan } from '../api/types'
import type { PlansState } from '../hooks/usePlans'
import { comparePlan, type Comparison } from '../model/compare'
import { formatCents } from '../model/format'

interface Props {
  readonly draft: Partial<NewPaymentPlan>
  readonly activePlans: PlansState
}

const codes = (plans: PaymentPlan[]) => plans.map((plan) => plan.code).join(', ')

function SameTerms({ plans }: { readonly plans: PaymentPlan[] }) {
  if (plans.length === 0) {
    return <p>No active plan has these installments, frequency and APR.</p>
  }
  return (
    <Message tone="warning">
      Same installments, frequency and APR as: <strong>{codes(plans)}</strong>.
    </Message>
  )
}

function Amounts({ overlapping, newlyCovered }: NonNullable<Comparison['amounts']>) {
  const ranges = newlyCovered
    .map(({ from, to }) => `${formatCents(from)} – ${formatCents(to)}`)
    .join(', ')
  return (
    <>
      <p>
        {overlapping.length === 0
          ? 'No active plan accepts any amount in this range.'
          : `Active plans sharing part of this range: ${codes(overlapping)}.`}
      </p>
      <p>
        {ranges
          ? `Amounts only this plan would cover: ${ranges}.`
          : 'Every amount in this range is already accepted by an active plan.'}
      </p>
    </>
  )
}

function Body({ draft, activePlans }: Props) {
  if (activePlans.loading) {
    return <p>Loading active plans…</p>
  }
  if (!activePlans.plans) {
    return <p>Comparison unavailable: the active plans could not be loaded.</p>
  }
  const { sameTerms, amounts } = comparePlan(draft, activePlans.plans)
  if (!sameTerms && !amounts) {
    return <p>Fill in the terms or the amounts to compare with the active plans.</p>
  }
  return (
    <>
      {sameTerms && <SameTerms plans={sameTerms} />}
      {amounts && <Amounts {...amounts} />}
    </>
  )
}

export function PlanComparison(props: Props) {
  return (
    <Card title="Compared with active plans" variant="insight" live>
      <Body {...props} />
    </Card>
  )
}
