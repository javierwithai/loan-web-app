import type { Frequency, NewPaymentPlan } from '../api/types'
import { parseHundredths } from './format'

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
  /** Only the fields that are valid so far. */
  plan: Partial<NewPaymentPlan>
  errors: FieldErrors
}

// The value rules of the backend spec, checked here for early feedback. The backend has the last word.
export function readDraft(values: FormValues): Draft {
  const plan: Partial<NewPaymentPlan> = { frequency: values.frequency as Frequency }
  const errors: FieldErrors = {}

  if (/^[A-Z][A-Z0-9_]{0,39}$/.test(values.code)) {
    plan.code = values.code
  } else {
    errors.code = 'Up to 40 capital letters, digits and _, starting with a letter.'
  }

  if (values.name.trim() === '') {
    errors.name = 'Must not be blank.'
  } else if (values.name.length > 100) {
    errors.name = 'Must be at most 100 characters.'
  } else {
    plan.name = values.name
  }

  const installments = /^\d+$/.test(values.installments) ? Number(values.installments) : 0
  if (installments >= 1 && installments <= 60) {
    plan.installments = installments
  } else {
    errors.installments = 'Must be a whole number between 1 and 60.'
  }

  const apr = parseHundredths(values.aprBasisPoints)
  if (apr !== undefined && apr <= 3600) {
    plan.aprBasisPoints = apr
  } else {
    errors.aprBasisPoints = 'Must be between 0 and 36, with up to 2 decimals.'
  }

  const minAmount = parseHundredths(values.minAmount)
  if (minAmount) {
    plan.minAmount = minAmount
  } else {
    errors.minAmount = 'Must be an amount greater than 0, such as 50 or 50.25.'
  }

  const maxAmount = parseHundredths(values.maxAmount)
  if (!maxAmount) {
    errors.maxAmount = 'Must be an amount greater than 0, such as 1000 or 1000.50.'
  } else if (minAmount && maxAmount <= minAmount) {
    errors.maxAmount = 'Must be greater than the minimum amount.'
  } else {
    plan.maxAmount = maxAmount
  }

  return { plan, errors }
}
