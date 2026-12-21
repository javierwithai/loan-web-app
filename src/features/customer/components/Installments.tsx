import { DataTable } from '../../../shared/components/DataTable/DataTable'
import { formatCents, formatDate } from '../../../shared/format'
import type { Loan } from '../api/types'
import styles from './Installments.module.css'
import { INSTALLMENT_STATE_LABELS } from './installmentStates'

export function Installments({ loan }: { readonly loan: Loan }) {
  return (
    <div className={styles.timeline}>
      <DataTable>
        <caption>Installments of loan {loan.id}</caption>
        <thead>
          <tr>
            <th scope="col">Payment</th>
            <th scope="col">Due date</th>
            <th scope="col">Principal</th>
            <th scope="col">Interest</th>
            <th scope="col">Total</th>
            <th scope="col">State</th>
          </tr>
        </thead>
        <tbody>
          {loan.installments.map(({ number, dueDate, principal, interest, total, state }) => (
            <tr key={number}>
              <th scope="row">{number}</th>
              <td data-label="Due date">{formatDate(dueDate)}</td>
              <td data-label="Principal">{formatCents(principal)}</td>
              <td data-label="Interest">{formatCents(interest)}</td>
              <td data-label="Total">{formatCents(total)}</td>
              {/* Without a state the cell is empty and has no label, so a narrow screen leaves it out. */}
              {state ? <td data-label="State">{INSTALLMENT_STATE_LABELS[state]}</td> : <td />}
            </tr>
          ))}
        </tbody>
      </DataTable>
    </div>
  )
}
