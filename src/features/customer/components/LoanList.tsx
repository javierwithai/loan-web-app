import { Card } from '../../../shared/components/Card/Card'
import { DataTable } from '../../../shared/components/DataTable/DataTable'
import { Message } from '../../../shared/components/Message/Message'
import type { Loan } from '../api/types'
import type { LoadState } from '../hooks/useLoad'
import { LOAN_COLUMNS } from './loanColumns'
import { LoanRow } from './LoanRow'

function Loans({ data: loans, error }: Readonly<LoadState<Loan[]>>) {
  if (error) {
    return (
      <Message tone="error" role="alert">
        {error}
      </Message>
    )
  }
  if (!loans) {
    return <p role="status">Loading your loans…</p>
  }
  if (loans.length === 0) {
    return <p>You have no loans yet.</p>
  }

  return (
    <DataTable>
      <caption>Your loans and their installments</caption>
      <thead>
        <tr>
          {LOAN_COLUMNS.map((column) => (
            <th key={column} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {loans.map((loan) => (
          <LoanRow key={loan.id} loan={loan} />
        ))}
      </tbody>
    </DataTable>
  )
}

export function LoanList(state: Readonly<LoadState<Loan[]>>) {
  return (
    <Card title="Your loans">
      <Loans {...state} />
    </Card>
  )
}
