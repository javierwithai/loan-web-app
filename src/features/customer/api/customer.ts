import { apiRequest } from '../../../shared/api/client'
import type { CreateLoanRequest, CreditDecision, Loan, RegisterUserRequest, User } from './types'

const userPath = (userId: number | string) => `/v1/users/${encodeURIComponent(userId)}`

/** Registers a user. The backend sets the credit limit and the date. */
export function registerUser(user: RegisterUserRequest): Promise<User> {
  return apiRequest<User>('/v1/users', { method: 'POST', body: user, asOperator: true })
}

export function getCustomer(userId: number | string, signal?: AbortSignal): Promise<User> {
  return apiRequest<User>(userPath(userId), { asCustomer: String(userId), signal })
}

export function listLoans(userId: number | string, signal?: AbortSignal): Promise<Loan[]> {
  return apiRequest<Loan[]>(`${userPath(userId)}/loans`, { asCustomer: String(userId), signal })
}

/** Whether the customer could take a loan for the amount. Nothing is stored. An amount left out is not sent. */
export function getCreditDecision(
  userId: number | string,
  amount: number | string | undefined,
  signal?: AbortSignal,
): Promise<CreditDecision> {
  const query = amount === undefined ? '' : `?${new URLSearchParams({ amount: String(amount) }).toString()}`
  return apiRequest<CreditDecision>(`${userPath(userId)}/credit-decisions${query}`, {
    asCustomer: String(userId),
    signal,
  })
}

/** A request sent again with the same key is not done twice. */
export function createLoan(userId: number | string, loan: CreateLoanRequest, idempotencyKey: string): Promise<Loan> {
  return apiRequest<Loan>(`${userPath(userId)}/loans`, {
    method: 'POST',
    body: loan,
    asCustomer: String(userId),
    idempotencyKey,
  })
}
