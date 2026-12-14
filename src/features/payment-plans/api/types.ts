export type Frequency = 'BIWEEKLY' | 'MONTHLY'

export type PlanStatus = 'ACTIVE' | 'RETIRED'

export interface NewPaymentPlan {
  code: string
  name: string
  installments: number
  frequency: Frequency
  aprBasisPoints: number
  /** Cents, included. */
  minAmount: number
  /** Cents, included. */
  maxAmount: number
}

export interface PaymentPlan extends NewPaymentPlan {
  id: number
  status: PlanStatus
  createdAt: string
}
