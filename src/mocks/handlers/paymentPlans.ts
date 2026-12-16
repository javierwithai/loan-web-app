import { http, HttpResponse, type RequestHandler } from 'msw'
import type { NewPaymentPlan, PaymentPlan } from '../../features/payment-plans/api/types'
import { examplePlans } from '../fixtures/paymentPlans'
import {
  codeAlreadyExists,
  fieldProblems,
  invalidProblem,
  problems,
  requiredProblem,
  validationFailed,
  type FieldProblem,
  type Problem,
} from '../fixtures/problems'

let plans: PaymentPlan[] = []

export function resetPlans(seed: PaymentPlan[] = examplePlans): void {
  plans = seed.map((plan) => ({ ...plan }))
}

resetPlans()

/** The plans as they are now, for the other mock handlers. */
export function currentPlans(): readonly PaymentPlan[] {
  return plans
}

export function problemResponse(problem: Problem) {
  return HttpResponse.json(problem, {
    status: problem.status,
    headers: { 'Content-Type': 'application/problem+json' },
  })
}

function operatorProblem(request: Request) {
  const id = request.headers.get('Requesting-User-Id')
  if (id === null) {
    return problemResponse(problems.unknownUser)
  }
  if (id !== '1') {
    return problemResponse(problems.forbidden)
  }
  return undefined
}

const TEXT_FIELDS = ['code', 'name'] as const
const NUMBER_FIELDS = ['installments', 'aprBasisPoints', 'minAmount', 'maxAmount'] as const

// Like the real backend, the mock refuses what it cannot read: missing fields and values of the wrong type. It does
// not know the business rules, so it accepts any number.
function unreadable(body: Record<string, unknown>): FieldProblem[] {
  const found: FieldProblem[] = []
  for (const field of TEXT_FIELDS) {
    if (typeof body[field] !== 'string' || body[field].trim() === '') {
      found.push(requiredProblem(field))
    }
  }
  for (const field of NUMBER_FIELDS) {
    if (body[field] === undefined) {
      found.push(requiredProblem(field))
    } else if (typeof body[field] !== 'number') {
      found.push(invalidProblem(field))
    }
  }
  return found
}

// A factory, so the end-to-end tests can reuse these handlers outside the app.
export function createPaymentPlanHandlers(apiBaseUrl: string): RequestHandler[] {
  const url = `${apiBaseUrl}/v1/payment-plans`
  return [
    http.get(url, ({ request }) => {
      const params = new URL(request.url).searchParams
      const includeRetired = params.get('status') === 'ALL'
      const denied = includeRetired ? operatorProblem(request) : undefined
      if (denied) {
        return denied
      }
      const amount = params.has('amount') ? Number(params.get('amount')) : undefined
      // The backend takes whole cents.
      if (amount !== undefined && !Number.isInteger(amount)) {
        return problemResponse(validationFailed(fieldProblems.amountNotANumber))
      }
      const found = plans
        .filter((plan) => includeRetired || plan.status === 'ACTIVE')
        .filter(
          (plan) => amount === undefined || (plan.minAmount <= amount && amount <= plan.maxAmount),
        )
        // Code order by character, as the backend does: MONTHS_12 comes before MONTHS_3.
        .sort((a, b) => (a.code < b.code ? -1 : 1))
      return HttpResponse.json(found)
    }),

    http.post(url, async ({ request }) => {
      const denied = operatorProblem(request)
      if (denied) {
        return denied
      }
      const body = (await request.json()) as NewPaymentPlan & Record<string, unknown>
      const missing = unreadable(body)
      if (missing.length > 0) {
        return problemResponse(validationFailed(...missing))
      }
      if (plans.some((plan) => plan.code === body.code)) {
        return problemResponse(codeAlreadyExists(body.code))
      }
      const created: PaymentPlan = {
        ...body,
        id: plans.length + 1,
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
      }
      plans.push(created)
      return HttpResponse.json(created, { status: 201 })
    }),

    http.patch(`${url}/:planId`, ({ request, params }) => {
      const denied = operatorProblem(request)
      if (denied) {
        return denied
      }
      const plan = plans.find((candidate) => candidate.id === Number(params.planId))
      if (!plan) {
        return problemResponse(problems.planNotFound)
      }
      if (plan.status === 'RETIRED') {
        return problemResponse(problems.alreadyRetired)
      }
      plan.status = 'RETIRED'
      return HttpResponse.json(plan)
    }),
  ]
}
