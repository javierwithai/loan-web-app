import type { Frequency, NewPaymentPlan } from '../api/types'
import { parseHundredths, parseWhole } from './format'

export type PlanField = keyof NewPaymentPlan

export type FormValues = Record<PlanField, string>

export type FieldErrors = Partial<Record<PlanField, string>>

export const EMPTY_FORM: FormValues = {
  code: '',
  name: '',
  installments: '',
  frequency: 'BIWEEKLY',
  aprBasisPoints: '',
  minAmount: '',
  maxAmount: '',
}

export interface Draft {
  /** Only the fields that could be read. */
  plan: Partial<NewPaymentPlan>
  errors: FieldErrors
}

// Golden rule (docs/AGENTS.md): no business rules here. This only checks that each field has a
// value and that the value can be converted to what the API takes. The backend validates the rest.
export function readDraft(values: FormValues): Draft {
  const plan: Partial<NewPaymentPlan> = { frequency: values.frequency as Frequency }
  const errors: FieldErrors = {}

  function read<F extends PlanField>(
    field: F,
    convert: (text: string) => NewPaymentPlan[F] | undefined,
    unreadable = '',
  ) {
    const text = values[field]
    if (text.trim() === '') {
      errors[field] = 'Required.'
      return
    }
    const value = convert(text)
    if (value === undefined) {
      errors[field] = unreadable
    } else {
      plan[field] = value
    }
  }

  const decimal = 'Enter a number with up to 2 decimals.'
  read('code', (text) => text)
  read('name', (text) => text)
  read('installments', parseWhole, 'Enter a whole number.')
  read('aprBasisPoints', parseHundredths, decimal)
  read('minAmount', parseHundredths, decimal)
  read('maxAmount', parseHundredths, decimal)

  return { plan, errors }
}
