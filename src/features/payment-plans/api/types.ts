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

/**
 * What the form sends: the user's input, converted to the API's units where that is possible and otherwise
 * left as typed. The backend decides whether it is valid, and says why.
 */
export interface CreatePlanRequest {
  code: string
  name: string
  frequency: Frequency
  installments?: number | string
  aprBasisPoints?: number | string
  minAmount?: number | string
  maxAmount?: number | string
}

export interface PaymentPlan extends NewPaymentPlan {
  id: number
  status: PlanStatus
  createdAt: string
}
