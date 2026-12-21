import { Message } from '../../../shared/components/Message/Message'
import { StatusBadge } from '../../../shared/components/StatusBadge/StatusBadge'
import type { PaymentPlan } from '../api/types'
import type { PlansState } from '../hooks/usePlans'
import { formatApr, formatCents, FREQUENCY_LABELS } from '../../../shared/format'
import styles from './PlanList.module.css'

interface Props extends Readonly<PlansState> {
  readonly filtered: boolean
  readonly onRetire: (plan: PaymentPlan) => void
}

export function PlanList({ loading, plans, error, filtered, onRetire }: Props) {
  if (loading) {
    return <p role="status">Loading plans…</p>
  }
  if (!plans) {
    return (
      <Message tone="error" role="alert">
        {error}
      </Message>
    )
  }
  if (plans.length === 0) {
    return <p>{filtered ? 'No plan accepts this amount.' : 'There are no plans yet.'}</p>
  }

  return (
    <div className={styles.tableScroll}>
      <table>
        <caption>Payment plans</caption>
        <thead>
          <tr>
            <th scope="col">Code</th>
            <th scope="col">Name</th>
            <th scope="col">Installments</th>
            <th scope="col">Frequency</th>
            <th scope="col">APR</th>
            <th scope="col">Amounts</th>
            <th scope="col">Status</th>
            <th scope="col">Created (UTC)</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {plans.map((plan) => (
            <tr key={plan.id}>
              <th scope="row">{plan.code}</th>
              <td data-label="Name">{plan.name}</td>
              <td data-label="Installments">{plan.installments}</td>
              <td data-label="Frequency">{FREQUENCY_LABELS[plan.frequency]}</td>
              <td data-label="APR">{formatApr(plan.aprBasisPoints)}</td>
              <td data-label="Amounts">
                {formatCents(plan.minAmount)} – {formatCents(plan.maxAmount)}
              </td>
              <td data-label="Status">
                <StatusBadge active={plan.status === 'ACTIVE'} />
              </td>
              <td data-label="Created (UTC)" className={styles.createdDate}>{plan.createdAt.slice(0, 10)}</td>
              <td>
                {plan.status === 'ACTIVE' && (
                  <button
                    type="button"
                    aria-label={`Retire ${plan.code}`}
                    onClick={(event) => {
                      // Safari does not focus a clicked button, and the popup gives the focus back to what had it.
                      event.currentTarget.focus()
                      onRetire(plan)
                    }}
                  >
                    Retire
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
