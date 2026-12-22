import { useState } from 'react'
import { Button } from '../../../shared/components/Button/Button'
import { Modal } from '../../../shared/components/Modal/Modal'
import type { PaymentPlan } from '../../payment-plans'
import type { CustomerData } from '../hooks/useCustomerData'
import { CustomerDetails } from './CustomerDetails'
import styles from './CustomerView.module.css'
import { LoanList } from './LoanList'
import { TakeLoan } from './TakeLoan'

type Props = CustomerData & {
  /** The active plans, for their names. */
  readonly plans?: PaymentPlan[]
  /** The customer's loans are no longer the ones listed. */
  readonly onLoansChanged: () => void
}

/** Everything about one customer. Made again for each customer, so nothing of the last one stays. */
export function CustomerView({ id, customer, loans, plans, onLoansChanged }: Props) {
  const [taking, setTaking] = useState(false)

  return (
    <div className={styles.view}>
      <CustomerDetails {...customer} />
      <div>
        <Button variant="primary" onClick={() => setTaking(true)}>
          Take a new loan
        </Button>
      </div>
      <LoanList {...loans} plans={plans} />
      <Modal title="Take a new loan" full open={taking} onClose={() => setTaking(false)}>
        {/* Made again each time the popup opens, so it starts at the first step. */}
        {taking && <TakeLoan userId={id} onLoansChanged={onLoansChanged} onDone={() => setTaking(false)} />}
      </Modal>
    </div>
  )
}
