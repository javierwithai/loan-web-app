import { useCallback, useState } from 'react'
import { Button } from '../../../shared/components/Button/Button'
import { Modal } from '../../../shared/components/Modal/Modal'
import { listPlans } from '../../payment-plans'
import { getCustomer, listLoans } from '../api/customer'
import { useLoad } from '../hooks/useLoad'
import { CustomerDetails } from './CustomerDetails'
import { LoanList } from './LoanList'
import { TakeLoan } from './TakeLoan'

export function CustomerPage() {
  const customer = useLoad(getCustomer)
  const loans = useLoad(listLoans)
  // A loan only has the code of its plan. The names are those of the active plans, which anyone can list.
  const plans = useLoad(useCallback((signal: AbortSignal) => listPlans({}, signal), []))
  const [taking, setTaking] = useState(false)

  return (
    <>
      <CustomerDetails {...customer} />
      <div>
        <Button variant="primary" onClick={() => setTaking(true)}>
          Take a new loan
        </Button>
      </div>
      <LoanList {...loans} plans={plans.data} />
      <Modal title="Take a new loan" full open={taking} onClose={() => setTaking(false)}>
        {/* Made again each time the popup opens, so it starts at the first step. */}
        {taking && <TakeLoan
            onLoansChanged={() => {
              loans.reload()
              // The new loan may be on a plan that was not there before.
              plans.reload()
            }}
            onDone={() => setTaking(false)}
          />}
      </Modal>
    </>
  )
}
