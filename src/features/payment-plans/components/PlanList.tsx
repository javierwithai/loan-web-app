import type { PaymentPlan } from '../api/types'
import type { PlansState } from '../hooks/usePlans'
import { formatApr, formatCents, FREQUENCY_LABELS } from '../model/format'
import { RetireButton } from './RetireButton'

interface Props extends Readonly<PlansState> {
  readonly filtered: boolean
  readonly onRetire: (plan: PaymentPlan) => Promise<void>
}

export function PlanList({ loading, plans, error, filtered, onRetire }: Props) {
  if (loading) {
    return <p role="status">Loading plans…</p>
  }
  if (!plans) {
    return (
      <p className="error" role="alert">
        {error}
      </p>
    )
  }
  if (plans.length === 0) {
    return <p>{filtered ? 'No plan accepts this amount.' : 'There are no plans yet.'}</p>
  }

  return (
    <div className="table-scroll">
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
              <td>{plan.name}</td>
              <td>{plan.installments}</td>
              <td>{FREQUENCY_LABELS[plan.frequency]}</td>
              <td>{formatApr(plan.aprBasisPoints)}</td>
              <td>
                {formatCents(plan.minAmount)} – {formatCents(plan.maxAmount)}
              </td>
              <td>{plan.status === 'ACTIVE' ? 'Active' : 'Retired'}</td>
              <td>{plan.createdAt.slice(0, 10)}</td>
              <td>
                {plan.status === 'ACTIVE' && (
                  <RetireButton code={plan.code} onConfirm={() => onRetire(plan)} />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
