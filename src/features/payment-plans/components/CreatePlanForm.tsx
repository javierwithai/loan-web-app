import { useState, type SubmitEvent } from 'react'
import { ApiError } from '../../../shared/api/client'
import { Button } from '../../../shared/components/Button/Button'
import { Card } from '../../../shared/components/Card/Card'
import { errorId } from '../../../shared/components/Field/errorId'
import { Field } from '../../../shared/components/Field/Field'
import { Message } from '../../../shared/components/Message/Message'
import { createPlan } from '../api/paymentPlans'
import type { PaymentPlan } from '../api/types'
import { EMPTY_FORM, toRequest, type FieldErrors, type PlanField } from '../model/draft'
import { FREQUENCY_LABELS } from '../../../shared/format'
import { FormField } from './FormField'

interface Props {
  readonly onCreated: (plan: PaymentPlan) => void
}

interface Rejection {
  fields: FieldErrors
  general?: string
}

// Puts the backend's sentence for each field next to it; other sentences are for the whole form.
function toRejection(error: ApiError): Rejection {
  if (error.code === 'PLAN_CODE_ALREADY_EXISTS') {
    return { fields: { code: error.message } }
  }
  const fields: FieldErrors = {}
  const others: string[] = []
  for (const { field, message } of error.errors) {
    if (Object.hasOwn(EMPTY_FORM, field)) {
      const known = fields[field as PlanField]
      fields[field as PlanField] = known ? `${known} ${message}` : message
    } else {
      others.push(message)
    }
  }
  const general = error.errors.length > 0 ? others.join(' ') : error.message
  return { fields, general: general || undefined }
}

const NO_REJECTION: Rejection = { fields: {} }

export function CreatePlanForm({ onCreated }: Props) {
  const [values, setValues] = useState(EMPTY_FORM)
  const [sending, setSending] = useState(false)
  const [rejection, setRejection] = useState(NO_REJECTION)

  const change = (field: PlanField) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setRejection((current) => ({ ...current, fields: { ...current.fields, [field]: undefined } }))
  }

  const field = (name: PlanField) => ({
    name,
    value: values[name],
    error: rejection.fields[name],
    onChange: change(name),
  })

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    setRejection(NO_REJECTION)
    setSending(true)
    try {
      const created = await createPlan(toRequest(values))
      setValues(EMPTY_FORM)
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
        <Field
          controlId="plan-frequency"
          label="Frequency"
          error={rejection.fields.frequency}
        >
          <select
            id="plan-frequency"
            value={values.frequency}
            aria-invalid={Boolean(rejection.fields.frequency)}
            aria-describedby={rejection.fields.frequency ? errorId('plan-frequency') : undefined}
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
