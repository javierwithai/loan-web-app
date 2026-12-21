import { http, HttpResponse, type RequestHandler } from 'msw'
import { exampleLoans, exampleUser } from '../fixtures/customer'
import { quoteWithInterest } from '../fixtures/quotes'
import { fieldProblems, problems, validationFailed } from '../fixtures/problems'
import type { CreateLoanRequest, CreditDecision, Loan } from '../../features/customer/api/types'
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

// The loans taken since the last reset, newest first, and the keys they were taken with.
let taken: Loan[] = []
const usedKeys = new Set<string>()

export function resetLoans() {
  taken = []
  usedKeys.clear()
}

// The mock does not work out credit: it declines what is over the whole limit of the example user.
function decide(amount: number): CreditDecision {
  const declined = amount > exampleUser.creditLimit
  return {
    userId: exampleUser.id,
    amount,
    result: declined ? 'DECLINED' : 'APPROVED',
    reasons: declined
      ? [
          {
            code: 'AMOUNT_EXCEEDS_AVAILABLE_CREDIT',
            params: { availableCredit: exampleUser.creditLimit },
            message: `The purchase amount is more than your available credit of ${formatCents(exampleUser.creditLimit)}.`,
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
  const registered = String(exampleUser.id)
  return [
    http.get(url, ({ request, params }) => {
      const denied = refused(request, params.userId)
      if (denied) {
        return denied
      }
      return params.userId === registered ? HttpResponse.json(exampleUser) : problemResponse(problems.userNotFound)
    }),

    // Like the real backend, a user who is not registered has no loans.
    http.get(`${url}/loans`, ({ request, params }) => {
      const loans = params.userId === registered ? [...taken, ...exampleLoans] : []
      return refused(request, params.userId) ?? HttpResponse.json(loans)
    }),

    http.get(`${url}/credit-decisions`, ({ request, params }) => {
      const denied = refused(request, params.userId)
      if (denied) {
        return denied
      }
      const amount = new URL(request.url).searchParams.get('amount')
      const problem = unreadableAmount(amount)
      return problem ? problemResponse(validationFailed(problem)) : HttpResponse.json(decide(Number(amount)))
    }),

    http.post(`${url}/loans`, async ({ request, params }) => {
      const denied = refused(request, params.userId)
      if (denied) {
        return denied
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
        userId: exampleUser.id,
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
