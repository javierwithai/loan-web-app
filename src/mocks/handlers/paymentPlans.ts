import { http, HttpResponse, type RequestHandler } from 'msw'
import type { NewPaymentPlan, PaymentPlan } from '../../features/payment-plans/api/types'
import { examplePlans } from '../fixtures/paymentPlans'

let plans: PaymentPlan[] = []

export function resetPlans(seed: PaymentPlan[] = examplePlans): void {
  plans = seed.map((plan) => ({ ...plan }))
}

resetPlans()

function problem(status: number, code: string, detail: string, errors?: object[]) {
  return HttpResponse.json(
    { status, code, detail, errors },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  )
}

function operatorProblem(request: Request) {
  const id = request.headers.get('Requesting-User-Id')
  if (id === null) {
    return problem(400, 'VALIDATION_FAILED', 'The request has 1 invalid field.', [
      { field: 'Requesting-User-Id', code: 'REQUIRED', message: 'Header is required.' },
    ])
  }
  if (id !== '1') {
    return problem(403, 'FORBIDDEN', 'The requesting user is not allowed to perform this operation.')
  }
  return undefined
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
      const body = (await request.json()) as NewPaymentPlan
      if (plans.some((plan) => plan.code === body.code)) {
        return problem(
          409,
          'PLAN_CODE_ALREADY_EXISTS',
          `A payment plan with code ${body.code} already exists.`,
        )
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
        return problem(404, 'PLAN_NOT_FOUND', `Payment plan ${String(params.planId)} does not exist.`)
      }
      if (plan.status === 'RETIRED') {
        return problem(409, 'PLAN_ALREADY_RETIRED', `Payment plan ${plan.id} is already retired.`)
      }
      plan.status = 'RETIRED'
      return HttpResponse.json(plan)
    }),
  ]
}
