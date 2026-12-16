import type { Frequency } from '../../payment-plans/api/types'

/** What the form sends: cents, or the text as typed if it cannot be converted. Empty fields are left out. */
export interface QuoteQuery {
  amount?: number | string
  plan?: string
  startDate?: string
}

export interface QuoteInstallment {
  number: number
  /** yyyy-mm-dd */
  dueDate: string
  principal: number
  interest: number
  total: number
}

export interface Notice {
  code: string
  params: Record<string, string>
  /** A sentence to show as it is. */
  message: string
}

export interface Quote {
  /** Cents. */
  amount: number
  plan: string
  frequency: Frequency
  aprBasisPoints: number
  /** yyyy-mm-dd */
  startDate: string
  installments: QuoteInstallment[]
  totalInterest: number
  totalToPay: number
  notices: Notice[]
}
