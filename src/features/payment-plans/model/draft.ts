import type { CreatePlanRequest, Frequency, NewPaymentPlan } from '../api/types'
import { parseHundredths, parseWhole } from '../../../shared/format'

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

// Golden rule (docs/AGENTS.md): the frontend validates nothing. It converts what was typed to the API's units
// when it can, leaves out what is empty and sends anything else as typed. The backend judges all of it.
function read(text: string, convert: (text: string) => number | undefined): number | string | undefined {
  return text.trim() === '' ? undefined : (convert(text) ?? text)
}

export function toRequest(values: FormValues): CreatePlanRequest {
  return {
    code: values.code,
    name: values.name,
    frequency: values.frequency as Frequency,
    installments: read(values.installments, parseWhole),
    aprBasisPoints: read(values.aprBasisPoints, parseHundredths),
    minAmount: read(values.minAmount, parseHundredths),
    maxAmount: read(values.maxAmount, parseHundredths),
  }
}
