import { useState } from 'react'
import type { ApiError } from '../../../shared/api/client'
import { Button } from '../../../shared/components/Button/Button'
import { Card } from '../../../shared/components/Card/Card'
import { Message } from '../../../shared/components/Message/Message'
import { Modal } from '../../../shared/components/Modal/Modal'
import { retirePlan } from '../api/paymentPlans'
import type { PaymentPlan } from '../api/types'
import { usePlans } from '../hooks/usePlans'
import { AmountFilter } from './AmountFilter'
import { CreatePlanForm } from './CreatePlanForm'
import styles from './PaymentPlansPage.module.css'
import { PlanList } from './PlanList'

interface Notice {
  text: string
  failed?: boolean
}

export function PaymentPlansPage() {
  const [includeRetired, setIncludeRetired] = useState(false)
  const [amount, setAmount] = useState<number | string>()
  const [revision, setRevision] = useState(0)
  const [notice, setNotice] = useState<Notice>()
  const [creating, setCreating] = useState(false)
  const listed = usePlans(includeRetired, amount, revision)

  const reload = () => setRevision((current) => current + 1)

  async function retire(plan: PaymentPlan) {
    setNotice(undefined)
    try {
      await retirePlan(plan.id)
      setNotice({ text: `${plan.code} was retired.` })
      reload()
    } catch (error) {
      const { explanation, code } = error as ApiError
      setNotice({ text: explanation, failed: true })
      // The list is out of date.
      if (code === 'PLAN_ALREADY_RETIRED' || code === 'PLAN_NOT_FOUND') {
        reload()
      }
    }
  }

  function created(plan: PaymentPlan) {
    setCreating(false)
    setNotice({ text: `${plan.code} was created.` })
    reload()
  }

  return (
    <>
      <Card
        title="Plans"
        action={
          <Button variant="primary" onClick={() => setCreating(true)}>
            New plan
          </Button>
        }
      >
        <AmountFilter onChange={setAmount} />
        <label className={styles.retiredToggle}>
          <input
            type="checkbox"
            checked={includeRetired}
            onChange={(event) => setIncludeRetired(event.target.checked)}
          />{' '}
          Show retired plans
        </label>
        {notice && (
          <Message tone={notice.failed ? 'error' : 'success'} role={notice.failed ? 'alert' : 'status'}>
            {notice.text}
          </Message>
        )}
        <PlanList {...listed} filtered={amount !== undefined} onRetire={retire} />
      </Card>
      <Modal title="New plan" open={creating} onClose={() => setCreating(false)}>
        <CreatePlanForm onCreated={created} />
      </Modal>
    </>
  )
}
