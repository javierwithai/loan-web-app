export interface User {
  id: number
  firstName: string
  lastName: string
  age: number
  email: string
  /** In cents. */
  creditLimit: number
  /** When the user was registered, in UTC. */
  createdAt: string
}

export interface LoanInstallment {
  number: number
  dueDate: string
  principal: number
  interest: number
  total: number
  /** Null or left out while it is not paid and not due. */
  state?: 'PAID' | 'NOT_PAID' | null
}

export interface Loan {
  id: number
  userId: number
  merchantId: number
  /** In cents. */
  amount: number
  startDate: string
  /** The code of the plan. */
  plan: string
  frequency: 'BIWEEKLY' | 'MONTHLY'
  aprBasisPoints: number
  status: 'ACTIVE'
  installments: LoanInstallment[]
  totalInterest: number
  totalToPay: number
  createdAt: string
}

export interface CreditDecision {
  userId: number
  /** In cents. */
  amount: number
  result: 'APPROVED' | 'DECLINED'
  reasons: {
    code: string
    params?: Record<string, unknown>
    /** A sentence to show as it is. */
    message: string
  }[]
}

export interface CreateLoanRequest {
  /** A number, or the configured text if it cannot be converted. */
  merchantId: number | string
  /** Cents, as text. */
  amount: string
  plan: string
}

/** What is typed to register a user, converted to the API's units where it can be. The rest goes as typed. */
export interface RegisterUserRequest {
  /** The app does not send it: the backend gives the id. */
  id?: number
  firstName?: string
  lastName?: string
  /** Text, as the backend takes it. */
  age?: string
  email?: string
}
