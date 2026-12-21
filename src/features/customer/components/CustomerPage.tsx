import { getCustomer, listLoans } from '../api/customer'
import { useLoad } from '../hooks/useLoad'
import { CustomerDetails } from './CustomerDetails'
import { LoanList } from './LoanList'

export function CustomerPage() {
  const customer = useLoad(getCustomer)
  const loans = useLoad(listLoans)

  return (
    <>
      <CustomerDetails {...customer} />
      <LoanList {...loans} />
    </>
  )
}
