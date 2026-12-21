import { env } from '../../../config/env'
import { apiRequest } from '../../../shared/api/client'
import type { CreateLoanRequest, CreditDecision, Loan, User } from './types'

const userPath = () => `/v1/users/${encodeURIComponent(env.customerUserId)}`

export function getCustomer(signal?: AbortSignal): Promise<User> {
  return apiRequest<User>(userPath(), { asCustomer: true, signal })
}

export function listLoans(signal?: AbortSignal): Promise<Loan[]> {
  return apiRequest<Loan[]>(`${userPath()}/loans`, { asCustomer: true, signal })
}

/** Whether the customer could take a loan for the amount. Nothing is stored. An amount left out is not sent. */
export function getCreditDecision(amount: number | string | undefined, signal?: AbortSignal): Promise<CreditDecision> {
  const query = amount === undefined ? '' : `?${new URLSearchParams({ amount: String(amount) }).toString()}`
  return apiRequest<CreditDecision>(`${userPath()}/credit-decisions${query}`, { asCustomer: true, signal })
}

/** A request sent again with the same key is not done twice. */
export function createLoan(loan: CreateLoanRequest, idempotencyKey: string): Promise<Loan> {
  return apiRequest<Loan>(`${userPath()}/loans`, {
    method: 'POST',
    body: loan,
    asCustomer: true,
    idempotencyKey,
  })
}
