import type { PaymentPlan } from '../../features/payment-plans/api/types'

// Codes and amount limits come from the backend spec. The APRs of the monthly plans are made up.
function plan(
  id: number,
  code: string,
  name: string,
  terms: Pick<PaymentPlan, 'installments' | 'frequency' | 'aprBasisPoints' | 'minAmount' | 'maxAmount'>,
): PaymentPlan {
  return { id, code, name, ...terms, status: 'ACTIVE', createdAt: '2026-12-14T10:15:30Z' }
}

export const examplePlans: PaymentPlan[] = [
  plan(1, 'PAY_IN_4', 'Pay in 4', {
    installments: 4,
    frequency: 'BIWEEKLY',
    aprBasisPoints: 0,
    minAmount: 5000,
    maxAmount: 100000,
  }),
  plan(2, 'MONTHS_3', '3 months', {
    installments: 3,
    frequency: 'MONTHLY',
    aprBasisPoints: 1000,
    minAmount: 10000,
    maxAmount: 200000,
  }),
  plan(3, 'MONTHS_6', '6 months', {
    installments: 6,
    frequency: 'MONTHLY',
    aprBasisPoints: 1500,
    minAmount: 20000,
    maxAmount: 500000,
  }),
  plan(4, 'MONTHS_12', '12 months', {
    installments: 12,
    frequency: 'MONTHLY',
    aprBasisPoints: 2000,
    minAmount: 50000,
    maxAmount: 1000000,
  }),
]
