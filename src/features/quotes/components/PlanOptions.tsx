import { Button } from '../../../shared/components/Button/Button'
import { Card } from '../../../shared/components/Card/Card'
import { Message } from '../../../shared/components/Message/Message'
import { OptionCard } from '../../../shared/components/OptionCard/OptionCard'
import { formatApr, formatCents, FREQUENCY_LABELS } from '../../../shared/format'
import type { PaymentPlan } from '../../payment-plans'
import styles from './PlanOptions.module.css'

interface Props {
  readonly loading: boolean
  /** Missing until they are loaded. */
  readonly plans?: PaymentPlan[]
  /** The plan a quote was asked for, if any, and how that is going. The answer shows above its button. */
  readonly quoting?: { readonly code: string; readonly loading: boolean; readonly error?: string }
  readonly onSelect: (plan: PaymentPlan) => void
  /** Puts the cards in the middle of the room there is. */
  readonly centered?: boolean
}

export function PlanOptions({ loading, plans, quoting, onSelect, centered = false }: Props) {
  if (loading || !plans) {
    return <p role="status">Loading options…</p>
  }
  if (plans.length === 0) {
    return (
      <Card title="Payment options">
        <Message tone="info" role="status">
          No plan accepts this amount.
        </Message>
      </Card>
    )
  }

  return (
    <Card title="Payment options">
      <Message tone="info" role="status">
        Only valid payment plans for the purchase amount are shown
      </Message>
      <ul className={centered ? `${styles.grid} ${styles.centered}` : styles.grid}>
        {plans.map((plan) => (
          <li key={plan.id}>
            <OptionCard
              title={plan.name}
              action={
                <>
                  {/* Keeps the room for a line, so the button does not move when the message appears. */}
                  <div className={styles.feedback}>
                    {quoting?.code === plan.code && quoting.loading && <p role="status">Calculating your quote…</p>}
                    {quoting?.code === plan.code && quoting.error && (
                      <Message tone="error" role="alert">
                        {quoting.error}
                      </Message>
                    )}
                  </div>
                  {/* Not `disabled`: that would dim the button and drop its focus while the quote is calculated. */}
                  <Button
                    variant="primary"
                    aria-label={`Select ${plan.name}`}
                    aria-disabled={quoting?.loading}
                    onClick={() => !quoting?.loading && onSelect(plan)}
                  >
                    Select
                  </Button>
                </>
              }
            >
              <p>
                {plan.installments} {plan.installments === 1 ? 'installment' : 'installments'} ·{' '}
                {FREQUENCY_LABELS[plan.frequency]}
              </p>
              <p>Interest rate: {formatApr(plan.aprBasisPoints)}</p>
              <p>
                <strong>
                  from {formatCents(plan.minAmount)} up to {formatCents(plan.maxAmount)}
                </strong>
              </p>
            </OptionCard>
          </li>
        ))}
      </ul>
    </Card>
  )
}
