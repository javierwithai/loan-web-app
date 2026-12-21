import type { LoanInstallment } from '../api/types'

/** What the customer reads for each state. An installment without a state shows nothing. */
export const INSTALLMENT_STATE_LABELS: Record<NonNullable<LoanInstallment['state']>, string> = {
  PAID: 'Paid',
  NOT_PAID: 'Not paid',
}
