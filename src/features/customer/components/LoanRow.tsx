import { useId, useState } from 'react'
import { StatusBadge } from '../../../shared/components/StatusBadge/StatusBadge'
import { formatApr, formatCents, formatDate, FREQUENCY_LABELS } from '../../../shared/format'
import type { Loan } from '../api/types'
import { Installments } from './Installments'
import { LOAN_COLUMNS } from './loanColumns'

export function LoanRow({ loan }: { readonly loan: Loan }) {
  const [open, setOpen] = useState(false)
  const detailsId = useId()
  const action = open ? 'Hide' : 'Show'

  return (
    <>
      <tr>
        <th scope="row">Loan {loan.id}</th>
        <td data-label="Start date">{formatDate(loan.startDate)}</td>
        <td data-label="Amount">{formatCents(loan.amount)}</td>
        <td data-label="Plan">{loan.plan}</td>
        <td data-label="Frequency">{FREQUENCY_LABELS[loan.frequency]}</td>
        <td data-label="APR">{formatApr(loan.aprBasisPoints)}</td>
        <td data-label="Total interest">{formatCents(loan.totalInterest)}</td>
        <td data-label="Total to pay">{formatCents(loan.totalToPay)}</td>
        <td data-label="Status">
          <StatusBadge active={loan.status === 'ACTIVE'} />
        </td>
        <td data-label="Details">
          <button
            type="button"
            aria-label={`${action} installments of loan ${loan.id}`}
            aria-expanded={open}
            aria-controls={open ? detailsId : undefined}
            onClick={() => setOpen(!open)}
          >
            {action}
          </button>
        </td>
      </tr>
      {/* Only there while open: a hidden row would still show as an empty card on a narrow screen. */}
      {open && (
        <tr id={detailsId}>
          <td colSpan={LOAN_COLUMNS.length}>
            <Installments loan={loan} />
          </td>
        </tr>
      )}
    </>
  )
}
