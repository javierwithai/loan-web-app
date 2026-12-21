import { DataTable } from '../../../shared/components/DataTable/DataTable'
import { Facts } from '../../../shared/components/Facts/Facts'
import { Message } from '../../../shared/components/Message/Message'
import { formatApr, formatCents, formatDate, FREQUENCY_LABELS } from '../../../shared/format'
import type { Quote } from '../api/types'
import styles from './QuoteResult.module.css'

interface Props {
  readonly quote: Quote
  /** What the plan is called for people. The quote only has its code. */
  readonly planName: string
  /** Off where only the summary of the quote is wanted. */
  readonly withSchedule?: boolean
}

export function QuoteResult({ quote, planName, withSchedule = true }: Props) {
  return (
    <>
      <Facts>
        <div>
          <dt>Purchase</dt>
          <dd>{formatCents(quote.amount)}</dd>
        </div>
        <div>
          <dt>Plan</dt>
          <dd>{planName}</dd>
        </div>
        <div>
          <dt>Frequency</dt>
          <dd>{FREQUENCY_LABELS[quote.frequency]}</dd>
        </div>
        <div>
          <dt>APR</dt>
          <dd>{formatApr(quote.aprBasisPoints)}</dd>
        </div>
        <div>
          <dt>Start date</dt>
          <dd>{formatDate(quote.startDate)}</dd>
        </div>
      </Facts>
      <Facts className={styles.totals}>
        <div>
          <dt>Total to pay</dt>
          <dd className={`${styles.total} ${styles.grandTotal}`}>{formatCents(quote.totalToPay)}</dd>
        </div>
        <div>
          <dt>Total interest</dt>
          <dd className={styles.total}>{formatCents(quote.totalInterest)}</dd>
        </div>
      </Facts>
      {quote.notices.map((notice) => (
        <Message key={notice.code} tone="info" role="status">
          {notice.message}
        </Message>
      ))}
      {withSchedule && (
        <DataTable>
          <caption>Payment schedule</caption>
          <thead>
            <tr>
              <th scope="col">Payment</th>
              <th scope="col">Due date</th>
              <th scope="col">Principal</th>
              <th scope="col">Interest</th>
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {quote.installments.map((installment) => (
              <tr key={installment.number}>
                <th scope="row">{installment.number}</th>
                <td data-label="Due date">{formatDate(installment.dueDate)}</td>
                <td data-label="Principal">{formatCents(installment.principal)}</td>
                <td data-label="Interest">{formatCents(installment.interest)}</td>
                <td data-label="Total" className={styles.total}>{formatCents(installment.total)}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
    </>
  )
}
