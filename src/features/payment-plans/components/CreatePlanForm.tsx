import { useState, type SubmitEvent } from 'react'
import { ApiError } from '../../../shared/api/client'
import { Button } from '../../../shared/components/Button/Button'
import { Card } from '../../../shared/components/Card/Card'
import { Field } from '../../../shared/components/Field/Field'
import { Message } from '../../../shared/components/Message/Message'
import { createPlan } from '../api/paymentPlans'
import type { NewPaymentPlan, PaymentPlan } from '../api/types'
import type { PlansState } from '../hooks/usePlans'
import { EMPTY_FORM, readDraft, type FieldErrors, type PlanField } from '../model/draft'
import { FREQUENCY_LABELS } from '../model/format'
import { FormField } from './FormField'
import { PlanComparison } from './PlanComparison'

interface Props {
  readonly activePlans: PlansState
  readonly onCreated: (plan: PaymentPlan) => void
}

interface Rejection {
  fields: FieldErrors
  general?: string
}

// Puts each backend error next to its field; anything else is shown for the whole form.
function toRejection(error: ApiError): Rejection {
  if (error.code === 'PLAN_CODE_ALREADY_EXISTS') {
    return { fields: { code: error.message } }
  }
  const fields: FieldErrors = {}
  const others: string[] = []
  for (const { field, message } of error.errors) {
    if (Object.hasOwn(EMPTY_FORM, field)) {
      fields[field as PlanField] = message
    } else {
      others.push(`${field}: ${message}`)
    }
  }
  const onlyFields = error.errors.length > 0 && others.length === 0
  return { fields, general: onlyFields ? undefined : [error.message, ...others].join(' ') }
}

const NO_REJECTION: Rejection = { fields: {} }

export function CreatePlanForm({ activePlans, onCreated }: Props) {
  const [values, setValues] = useState(EMPTY_FORM)
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)
  const [rejection, setRejection] = useState(NO_REJECTION)
  const draft = readDraft(values)
  const localErrors = submitted ? draft.errors : {}

  const change = (field: PlanField) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setRejection((current) => ({ ...current, fields: { ...current.fields, [field]: undefined } }))
  }

  const field = (name: PlanField) => ({
    name,
    value: values[name],
    error: localErrors[name] ?? rejection.fields[name],
    onChange: change(name),
  })

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    setSubmitted(true)
    setRejection(NO_REJECTION)
    if (Object.keys(draft.errors).length > 0) {
      return
    }
    setSending(true)
    try {
      const created = await createPlan(draft.plan as NewPaymentPlan)
      setValues(EMPTY_FORM)
      setSubmitted(false)
      onCreated(created)
    } catch (error) {
      setRejection(toRejection(error as ApiError))
    } finally {
      setSending(false)
    }
  }

  return (
    <Card title="New plan">
      <p>A plan cannot be edited after it is created. To change it, retire it and create another.</p>
      <form onSubmit={submit} noValidate>
        <FormField {...field('code')} label="Code (for example PAY_IN_4)" />
        <FormField {...field('name')} label="Name shown to customers" />
        <FormField {...field('installments')} label="Installments" inputMode="numeric" />
        <Field controlId="plan-frequency" label="Frequency">
          <select
            id="plan-frequency"
            value={values.frequency}
            onChange={(event) => change('frequency')(event.target.value)}
          >
            {Object.entries(FREQUENCY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <FormField {...field('aprBasisPoints')} label="APR (%)" inputMode="decimal" />
        <FormField {...field('minAmount')} label="Minimum purchase (USD)" inputMode="decimal" />
        <FormField {...field('maxAmount')} label="Maximum purchase (USD)" inputMode="decimal" />
        <PlanComparison draft={draft.plan} activePlans={activePlans} />
        {rejection.general && (
          <Message tone="error" role="alert">
            {rejection.general}
          </Message>
        )}
        <Button variant="primary" type="submit" disabled={sending}>
          {sending ? 'Creating…' : 'Create plan'}
        </Button>
      </form>
    </Card>
  )
}
