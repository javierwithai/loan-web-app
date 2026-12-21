import { env } from '../../../config/env'
import { apiRequest } from '../../../shared/api/client'
import type { Loan, User } from './types'

const userPath = () => `/v1/users/${encodeURIComponent(env.customerUserId)}`

export function getCustomer(signal?: AbortSignal): Promise<User> {
  return apiRequest<User>(userPath(), { asCustomer: true, signal })
}

export function listLoans(signal?: AbortSignal): Promise<Loan[]> {
  return apiRequest<Loan[]>(`${userPath()}/loans`, { asCustomer: true, signal })
}
