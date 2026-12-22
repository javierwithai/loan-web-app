import { useCallback, useState } from 'react'
import { Message } from '../../../shared/components/Message/Message'
import { Modal } from '../../../shared/components/Modal/Modal'
import { Transition } from '../../../shared/components/Transition/Transition'
import { listPlans } from '../../payment-plans'
import { useCustomerData } from '../hooks/useCustomerData'
import { useCustomers } from '../hooks/useCustomers'
import { useLoad } from '../hooks/useLoad'
import { CustomerPicker } from './CustomerPicker'
import { CustomerView } from './CustomerView'
import { NewCustomerForm } from './NewCustomerForm'

export function CustomerPage() {
  const { users, selected, select, add } = useCustomers()
  const { shown, reloadLoans } = useCustomerData(selected?.id)
  // A loan only has the code of its plan. The names are those of the active plans, which anyone can list.
  const plans = useLoad(useCallback((signal: AbortSignal) => listPlans({}, signal), []))
  const [creating, setCreating] = useState(false)

  // What is on the screen is the last customer whose data has arrived: it fades out only when the next one can fade in.
  let id: number | string = 'none'
  let content = (
    <Message tone="info" role="status">
      There are no customers yet. Create a new customer to begin.
    </Message>
  )
  if (shown) {
    id = shown.id
    content = (
      <CustomerView
        {...shown}
        plans={plans.data}
        onLoansChanged={() => {
          reloadLoans(shown.id)
          // The new loan may be on a plan that was not there before.
          plans.reload()
        }}
      />
    )
  } else if (selected) {
    id = 'loading'
    content = <p role="status">Loading the customer…</p>
  }

  return (
    <>
      <CustomerPicker users={users} selectedId={selected?.id} onSelect={select} onNew={() => setCreating(true)} />
      {/* Changing customer fades the last one out and the next one in. */}
      <Transition id={id}>{content}</Transition>
      <Modal title="New customer" full narrow open={creating} onClose={() => setCreating(false)}>
        <NewCustomerForm
          onCreated={(user) => {
            add(user)
            setCreating(false)
          }}
        />
      </Modal>
    </>
  )
}
