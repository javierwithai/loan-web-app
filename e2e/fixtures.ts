import { test as base, expect, type Page } from '@playwright/test'
import { getResponse } from 'msw'
import { examplePlans } from '../src/mocks/fixtures/paymentPlans'
import { createPaymentPlanHandlers, resetPlans } from '../src/mocks/handlers/paymentPlans'

export { examplePlans, expect }

export const PLANS_URL = '**/loan-app/v1/payment-plans'

/** A Problem Details answer, to force an error from the backend. */
export function problem(status: number, code: string, detail: string, errors?: unknown[]) {
  return {
    status,
    contentType: 'application/problem+json',
    body: JSON.stringify({ status, code, detail, errors }),
  }
}

// Serves the API with the same mock handlers the unit tests use.
async function serveMockApi(page: Page, baseURL: string) {
  const handlers = createPaymentPlanHandlers(`${baseURL}/loan-app`)
  await page.route('**/loan-app/v1/**', async (route) => {
    const request = route.request()
    const headers = Object.entries(await request.allHeaders()).filter(([n]) => !n.startsWith(':'))
    const response = await getResponse(
      handlers,
      new Request(request.url(), {
        method: request.method(),
        headers,
        body: request.postData(),
      }),
    )
    if (!response) {
      throw new Error(`No mock for ${request.method()} ${request.url()}`)
    }
    await route.fulfill({
      status: response.status,
      headers: Object.fromEntries(response.headers),
      body: await response.text(),
    })
  })
}

export const test = base.extend<{ mockApi: void }>({
  mockApi: [
    async ({ page, baseURL }, use) => {
      resetPlans()
      await serveMockApi(page, baseURL!)
      const crashes: Error[] = []
      page.on('pageerror', (error) => crashes.push(error))
      await use()
      expect(crashes, 'uncaught errors in the page').toEqual([])
    },
    { auto: true },
  ],
})

/** A missing header, exactly as the real backend answers it. */
export const missingHeader = problem(400, 'VALIDATION_FAILED', 'The request has 1 invalid field.', [
  { field: 'Requesting-User-Id', code: 'REQUIRED', message: 'Header is required.' },
])

export const missingHeaderText =
  'The request has 1 invalid field. Requesting-User-Id: Header is required.'

/** The codes of the listed plans, in order. */
export const listedCodes = (page: Page) => page.getByRole('rowheader')

export async function openPanel(page: Page) {
  await page.goto('/')
  await expect(page.getByRole('table')).toBeVisible()
}

export async function fillPlan(page: Page, values: Partial<Record<string, string>> = {}) {
  const plan = {
    Code: 'PAY_IN_2',
    'Name shown to customers': 'Pay in 2',
    Installments: '2',
    'APR (%)': '12.5',
    'Minimum purchase (USD)': '20',
    'Maximum purchase (USD)': '300.50',
    ...values,
  }
  for (const [label, value] of Object.entries(plan)) {
    await page.getByLabel(label).fill(value!)
  }
}

export const createButton = (page: Page) => page.getByRole('button', { name: 'Create plan' })
