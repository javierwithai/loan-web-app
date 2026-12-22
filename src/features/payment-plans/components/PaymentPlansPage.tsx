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
import { RetireDialog } from './RetireDialog'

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
  // Kept after the popup closes, so it can fade out as it was.
  const [asked, setAsked] = useState<{ plan: PaymentPlan; open: boolean }>()
  const [sending, setSending] = useState<number[]>([])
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

  async function confirmRetire(plan: PaymentPlan) {
    setSending((ids) => [...ids, plan.id])
    await retire(plan)
    setSending((ids) => ids.filter((id) => id !== plan.id))
    // By now the popup may be asking about another plan.
    setAsked((current) => (current?.plan.id === plan.id ? { plan, open: false } : current))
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
        <PlanList {...listed} filtered={amount !== undefined} onRetire={(plan) => setAsked({ plan, open: true })} />
      </Card>
      {/* Outside the table, which is replaced while it reloads. */}
      {asked && (
        <RetireDialog
          code={asked.plan.code}
          open={asked.open}
          sending={sending.includes(asked.plan.id)}
          onConfirm={() => confirmRetire(asked.plan)}
          onClose={() => setAsked({ plan: asked.plan, open: false })}
        />
      )}
      <Modal title="New plan" fading open={creating} onClose={() => setCreating(false)}>
        <CreatePlanForm onCreated={created} />
      </Modal>
    </>
  )
}
