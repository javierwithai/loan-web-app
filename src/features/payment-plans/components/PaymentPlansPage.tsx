import { useState } from 'react'
import type { ApiError } from '../../../shared/api/client'
import { retirePlan } from '../api/paymentPlans'
import type { PaymentPlan } from '../api/types'
import { usePlans } from '../hooks/usePlans'
import { AmountFilter } from './AmountFilter'
import { CreatePlanForm } from './CreatePlanForm'
import { PlanList } from './PlanList'

interface Notice {
  text: string
  failed?: boolean
}

export function PaymentPlansPage() {
  const [includeRetired, setIncludeRetired] = useState(false)
  const [amount, setAmount] = useState<number>()
  const [revision, setRevision] = useState(0)
  const [notice, setNotice] = useState<Notice>()
  const listed = usePlans(includeRetired, amount, revision)
  // The comparison needs every active plan, whatever the list is filtered by.
  const active = usePlans(false, undefined, revision)

  const reload = () => setRevision((current) => current + 1)

  async function retire(plan: PaymentPlan) {
    setNotice(undefined)
    try {
      await retirePlan(plan.id)
      setNotice({ text: `${plan.code} was retired.` })
      reload()
    } catch (error) {
      const { message, code } = error as ApiError
      setNotice({ text: message, failed: true })
      // The list is out of date.
      if (code === 'PLAN_ALREADY_RETIRED' || code === 'PLAN_NOT_FOUND') {
        reload()
      }
    }
  }

  function created(plan: PaymentPlan) {
    setNotice({ text: `${plan.code} was created.` })
    reload()
  }

  return (
    <>
      <section aria-labelledby="plans-title">
        <h2 id="plans-title">Plans</h2>
        <AmountFilter onChange={setAmount} />
        <label className="toggle">
          <input
            type="checkbox"
            checked={includeRetired}
            onChange={(event) => setIncludeRetired(event.target.checked)}
          />{' '}
          Show retired plans
        </label>
        {notice && (
          <p className={notice.failed ? 'error' : 'success'} role={notice.failed ? 'alert' : 'status'}>
            {notice.text}
          </p>
        )}
        <PlanList {...listed} filtered={amount !== undefined} onRetire={retire} />
      </section>
      <CreatePlanForm activePlans={active} onCreated={created} />
    </>
  )
}
