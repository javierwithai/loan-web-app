import { http, HttpResponse, type RequestHandler } from 'msw'
import { formatCents } from '../../shared/format'
import { exampleQuote, quoteWithInterest } from '../fixtures/quotes'
import {
  fieldProblems,
  problems,
  validationFailed,
  type FieldProblem,
} from '../fixtures/problems'
import { currentPlans, problemResponse } from './paymentPlans'

// Like the real backend, the mock refuses what it cannot read. It does not calculate: it answers the examples of the
// backend spec and, for any other valid request, a quote made only to have something to show.
function unreadable(params: URLSearchParams): FieldProblem[] {
  const found: FieldProblem[] = []
  const amount = params.get('amount')
  if (amount === null) {
    found.push(fieldProblems.amountRequired)
  } else if (!/^-?\d+$/.test(amount)) {
    found.push(fieldProblems.amountNotANumber)
  }
  if (!params.get('plan')) {
    found.push(fieldProblems.planRequired)
  }
  const startDate = params.get('startDate')
  if (startDate !== null && Number.isNaN(Date.parse(startDate))) {
    found.push(fieldProblems.startDateInvalid)
  }
  return found
}

export function createQuoteHandlers(apiBaseUrl: string): RequestHandler[] {
  return [
    http.get(`${apiBaseUrl}/v1/quotes`, ({ request }) => {
      const params = new URL(request.url).searchParams
      const missing = unreadable(params)
      if (missing.length > 0) {
        return problemResponse(validationFailed(...missing))
      }
      const amount = Number(params.get('amount'))
      if (amount <= 0) {
        return problemResponse(validationFailed(fieldProblems.amountNotGreater))
      }
      const plan = currentPlans().find(
        (candidate) => candidate.code.toLowerCase() === params.get('plan')?.toLowerCase(),
      )
      if (!plan) {
        return problemResponse(problems.planNotFound)
      }
      if (plan.status === 'RETIRED') {
        return problemResponse(problems.planRetired)
      }
      if (amount < plan.minAmount || amount > plan.maxAmount) {
        return problemResponse({
          ...problems.amountNotAllowedForPlan,
          detail: `This plan accepts purchases from ${formatCents(plan.minAmount)} to ${formatCents(plan.maxAmount)}.`,
          params: { minAmount: plan.minAmount, maxAmount: plan.maxAmount },
        })
      }
      if (plan.code === exampleQuote.plan && amount === exampleQuote.amount) {
        return HttpResponse.json(exampleQuote)
      }
      return HttpResponse.json({ ...quoteWithInterest, plan: plan.code, amount })
    }),
  ]
}
