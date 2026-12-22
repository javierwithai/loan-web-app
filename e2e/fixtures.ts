import { test as base, expect, type Page } from '@playwright/test'
import { getResponse } from 'msw'
import { examplePlans } from '../src/mocks/fixtures/paymentPlans'
import { fieldProblems, problems, validationFailed, type Problem } from '../src/mocks/fixtures/problems'
import { createCustomerHandlers, resetCustomers } from '../src/mocks/handlers/customer'
import { createPaymentPlanHandlers, resetPlans } from '../src/mocks/handlers/paymentPlans'
import { createQuoteHandlers } from '../src/mocks/handlers/quotes'

export { examplePlans, expect, fieldProblems, problems, validationFailed }

export const PLANS_URL = '**/loan-app/v1/payment-plans'

/** The backend's answer to a problem, to force an error in a test. */
export function fulfillProblem(problem: Problem) {
  return {
    status: problem.status,
    contentType: 'application/problem+json',
    body: JSON.stringify(problem),
  }
}

// Serves the API with the same mock handlers the unit tests use.
async function serveMockApi(page: Page, baseURL: string) {
  const handlers = [
    ...createPaymentPlanHandlers(`${baseURL}/loan-app`),
    ...createQuoteHandlers(`${baseURL}/loan-app`),
    ...createCustomerHandlers(`${baseURL}/loan-app`),
  ]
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
      resetCustomers()
      await serveMockApi(page, baseURL!)
      const crashes: Error[] = []
      page.on('pageerror', (error) => crashes.push(error))
      await use()
      expect(crashes, 'uncaught errors in the page').toEqual([])
    },
    { auto: true },
  ],
})

/** The codes of the listed plans, in order. */
export const listedCodes = (page: Page) => page.getByRole('rowheader')

/** Opens the app and goes to the operator panel, where the plans are. */
export async function goToOperator(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Operator' }).click()
}

export async function openPanel(page: Page) {
  await goToOperator(page)
  await expect(page.getByRole('table')).toBeVisible()
}

export const openPlanForm = (page: Page) => page.getByRole('button', { name: 'New plan' }).click()

/** Opens the popup, unless it is open already, and fills the form. */
export async function fillPlan(page: Page, values: Partial<Record<string, string>> = {}) {
  // By name: another popup may still be fading out.
  if (!(await page.getByRole('dialog', { name: 'New plan' }).isVisible())) {
    await openPlanForm(page)
  }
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
    // Only text fields: the customer's buttons are also named after installments.
    await page.getByRole('textbox', { name: label }).fill(value!)
  }
}

export const createButton = (page: Page) => page.getByRole('button', { name: 'Create plan' })

export const QUOTES_URL = '**/loan-app/v1/quotes*'

export async function openQuote(page: Page) {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Get a quote' })).toBeVisible()
}

/** Fills the "New customer" popup, opening it unless it is open already. Anything not given is the example customer's. */
export async function fillCustomer(page: Page, values: Partial<Record<string, string>> = {}) {
  if (!(await page.getByRole('dialog', { name: 'New customer' }).isVisible())) {
    await page.getByRole('button', { name: 'New customer' }).click()
  }
  const customer = {
    'First name': 'Lucía',
    'Last name': 'Fernández',
    Age: '29',
    Email: 'lucia.fernandez@example.com',
    ...values,
  }
  for (const [label, value] of Object.entries(customer)) {
    await page.getByRole('dialog', { name: 'New customer' }).getByRole('textbox', { name: label }).fill(value!)
  }
}

/** Opens the app, goes to the customer panel and creates the example customer, who is chosen at once. */
export async function openCustomerPanel(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Customer', exact: true }).click()
  await fillCustomer(page)
  await page.getByRole('button', { name: 'Create', exact: true }).click()
  await expect(page.getByRole('combobox', { name: 'Customer' })).toHaveText('Lucía Fernández')
  // The popup is still fading out: it must be gone before the page is used, or a popup opened again would reuse it.
  await expect(page.getByRole('dialog', { name: 'New customer' })).toBeHidden()
}
