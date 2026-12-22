import { http, HttpResponse, type RequestHandler } from 'msw'
import { exampleLoans, exampleUser } from '../fixtures/customer'
import { quoteWithInterest } from '../fixtures/quotes'
import {
  fieldProblems,
  invalidProblem,
  problems,
  requiredProblem,
  validationFailed,
  type FieldProblem,
} from '../fixtures/problems'
import type { CreateLoanRequest, CreditDecision, Loan, User } from '../../features/customer/api/types'
import { formatCents } from '../../shared/format'
import { currentPlans, problemResponse } from './paymentPlans'

// Only the user can read their own data, so the header has to name the user of the path.
function refused(request: Request, userId: unknown) {
  const requester = request.headers.get('Requesting-User-Id')
  if (requester === null) {
    return problemResponse(problems.unknownUser)
  }
  if (requester !== userId) {
    return problemResponse(problems.forbidden)
  }
  return undefined
}

// The users registered since the last reset.
let users: User[] = []
// The loans taken since the last reset, newest first, and the keys they were taken with.
let taken: Loan[] = []
const usedKeys = new Set<string>()

export function resetCustomers() {
  users = []
  taken = []
  usedKeys.clear()
}

const DEFAULT_CREDIT_LIMIT = 150000

const TEXT_USER_FIELDS = ['firstName', 'lastName', 'email'] as const

// Like the real backend, the mock refuses what it cannot read: missing fields and values of the wrong type. It does
// not know the business rules.
function unreadableUser(body: Record<string, unknown>): FieldProblem[] {
  const found: FieldProblem[] = []
  if (body.id !== undefined && typeof body.id !== 'number') {
    found.push(invalidProblem('id'))
  }
  for (const field of TEXT_USER_FIELDS) {
    if (typeof body[field] !== 'string' || body[field].trim() === '') {
      found.push(requiredProblem(field))
    }
  }
  if (typeof body.age !== 'string' || body.age.trim() === '') {
    found.push(requiredProblem('age'))
  }
  return found
}

// The mock does not work out credit: it declines what is over the whole limit of the user.
function decide(user: User, amount: number): CreditDecision {
  const declined = amount > user.creditLimit
  return {
    userId: user.id,
    amount,
    result: declined ? 'DECLINED' : 'APPROVED',
    reasons: declined
      ? [
          {
            code: 'AMOUNT_EXCEEDS_AVAILABLE_CREDIT',
            params: { availableCredit: user.creditLimit },
            message: `The purchase amount is more than your available credit of ${formatCents(user.creditLimit)}.`,
          },
        ]
      : [],
  }
}

function unreadableAmount(amount: string | null) {
  if (amount === null) {
    return fieldProblems.amountRequired
  }
  if (!/^-?\d+$/.test(amount)) {
    return fieldProblems.amountNotANumber
  }
  return Number(amount) > 0 ? undefined : fieldProblems.amountNotGreater
}

export function createCustomerHandlers(apiBaseUrl: string): RequestHandler[] {
  const url = `${apiBaseUrl}/v1/users/:userId`
  const find = (userId: unknown) => users.find((user) => String(user.id) === userId)
  return [
    http.post(`${apiBaseUrl}/v1/users`, async ({ request }) => {
      const body = (await request.json()) as Record<string, unknown>
      const unreadable = unreadableUser(body)
      if (unreadable.length > 0) {
        return problemResponse(validationFailed(...unreadable))
      }
      // The id is optional: without it, the backend gives the next one.
      const id = typeof body.id === 'number' ? body.id : exampleUser.id + users.length
      if (find(String(id))) {
        return problemResponse(problems.userAlreadyRegistered)
      }
      const email = String(body.email).toLowerCase()
      if (users.some((user) => user.email.toLowerCase() === email)) {
        return problemResponse(problems.emailAlreadyRegistered)
      }
      const user: User = {
        id,
        firstName: body.firstName as string,
        lastName: body.lastName as string,
        age: Number(body.age),
        email: body.email as string,
        creditLimit: DEFAULT_CREDIT_LIMIT,
        createdAt: exampleUser.createdAt,
      }
      users = [...users, user]
      return HttpResponse.json(user, { status: 201, headers: { Location: `${apiBaseUrl}/v1/users/${user.id}` } })
    }),

    http.get(url, ({ request, params }) => {
      const denied = refused(request, params.userId)
      if (denied) {
        return denied
      }
      const user = find(params.userId)
      return user ? HttpResponse.json(user) : problemResponse(problems.userNotFound)
    }),

    // Like the real backend, a user who is not registered has no loans.
    http.get(`${url}/loans`, ({ request, params }) => {
      const denied = refused(request, params.userId)
      if (denied) {
        return denied
      }
      const own = taken.filter((loan) => String(loan.userId) === params.userId)
      return HttpResponse.json(params.userId === String(exampleUser.id) ? [...own, ...exampleLoans] : own)
    }),

    http.get(`${url}/credit-decisions`, ({ request, params }) => {
      const denied = refused(request, params.userId)
      if (denied) {
        return denied
      }
      const user = find(params.userId)
      if (!user) {
        return problemResponse(problems.userNotFound)
      }
      const amount = new URL(request.url).searchParams.get('amount')
      const problem = unreadableAmount(amount)
      return problem ? problemResponse(validationFailed(problem)) : HttpResponse.json(decide(user, Number(amount)))
    }),

    http.post(`${url}/loans`, async ({ request, params }) => {
      const denied = refused(request, params.userId)
      if (denied) {
        return denied
      }
      const user = find(params.userId)
      if (!user) {
        return problemResponse(problems.userNotFound)
      }
      const { amount, plan, merchantId } = (await request.json()) as CreateLoanRequest
      const key = request.headers.get('Idempotency-Key')!
      if (usedKeys.has(key)) {
        return problemResponse(problems.operationAlreadyPerformed)
      }
      const problem = unreadableAmount(amount)
      if (problem) {
        return problemResponse(validationFailed(problem))
      }
      const chosen = currentPlans().find((candidate) => candidate.code === plan)
      if (!chosen) {
        return problemResponse(problems.planNotFound)
      }
      usedKeys.add(key)
      const { startDate, installments, totalInterest, totalToPay } = quoteWithInterest
      const loan: Loan = {
        id: exampleLoans.length + taken.length + 1,
        userId: user.id,
        merchantId: Number(merchantId),
        amount: Number(amount),
        startDate,
        plan,
        frequency: chosen.frequency,
        aprBasisPoints: chosen.aprBasisPoints,
        status: 'ACTIVE',
        installments,
        totalInterest,
        totalToPay,
        createdAt: `${startDate}T12:00:00Z`,
      }
      taken = [loan, ...taken]
      return HttpResponse.json(loan, { status: 201 })
    }),
  ]
}
