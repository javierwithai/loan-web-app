import { useId, useState } from 'react'
import { StatusBadge } from '../../../shared/components/StatusBadge/StatusBadge'
import { formatApr, formatCents, formatDate, FREQUENCY_LABELS } from '../../../shared/format'
import type { Loan } from '../api/types'
import { Installments } from './Installments'
import { LOAN_COLUMNS } from './loanColumns'
import styles from './LoanRow.module.css'

export function LoanRow({ loan, planName }: { readonly loan: Loan; readonly planName: string }) {
  const [open, setOpen] = useState(false)
  // The details stay for a moment after closing, while they fold away.
  const [present, setPresent] = useState(false)
  const detailsId = useId()
  const action = open ? 'Hide' : 'Show'

  return (
    <>
      <tr>
        <th scope="row">Loan {loan.id}</th>
        <td data-label="Start date">{formatDate(loan.startDate)}</td>
        <td data-label="Amount">{formatCents(loan.amount)}</td>
        <td data-label="Plan">{planName}</td>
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
            onClick={() => {
              setOpen(!open)
              if (!open) {
                setPresent(true)
              }
            }}
          >
            {action}
          </button>
        </td>
      </tr>
      {/* Only there while open or closing: a hidden row would still show as an empty card on a narrow screen. */}
      {present && (
        <tr id={detailsId} className={open ? styles.details : `${styles.details} ${styles.closing}`} inert={!open}>
          <td colSpan={LOAN_COLUMNS.length}>
            <div
              className={styles.fold}
              onAnimationEnd={(event) => {
                if (!open && event.target === event.currentTarget) {
                  setPresent(false)
                }
              }}
            >
              <div className={styles.clip}>
                <div className={styles.content}>
                  <Installments loan={loan} />
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}
