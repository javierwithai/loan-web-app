import { resetPlans } from '../src/mocks/handlers/paymentPlans'
import {
  examplePlans,
  expect,
  fieldProblems,
  fulfillProblem,
  listedCodes,
  openPanel,
  problems,
  test,
} from './fixtures'
import type { Page } from '@playwright/test'

const PLAN_URL = '**/loan-app/v1/payment-plans/1'

async function askToRetire(page: Page) {
  await openPanel(page)
  await page.getByRole('button', { name: 'Retire PAY_IN_4' }).click()
}

const confirm = (page: Page) => page.getByRole('button', { name: 'Yes, retire' }).click()

test('asks first, and cancelling changes nothing', async ({ page }) => {
  await askToRetire(page)
  await expect(page.getByRole('button', { name: 'Cancel' })).toBeFocused()

  await page.getByRole('button', { name: 'Cancel' }).click()

  await expect(page.getByRole('button', { name: 'Retire PAY_IN_4' })).toBeFocused()
  await expect(listedCodes(page)).toHaveCount(4)
})

test('retires after confirmation, as an operator', async ({ page }) => {
  await askToRetire(page)
  const sent = page.waitForRequest(PLAN_URL)

  await confirm(page)

  const request = await sent
  expect(request.method()).toBe('PATCH')
  expect(request.postDataJSON()).toEqual({ status: 'RETIRED' })
  expect((await request.allHeaders())['requesting-user-id']).toBe('1')
  await expect(page.getByText('PAY_IN_4 was retired.')).toBeVisible()
  await expect(listedCodes(page)).toHaveText(['MONTHS_12', 'MONTHS_3', 'MONTHS_6'])
})

test('reports a plan someone else already retired, and reloads', async ({ page }) => {
  await askToRetire(page)
  resetPlans(examplePlans.map((p) => (p.id === 1 ? { ...p, status: 'RETIRED' } : p)))

  await confirm(page)

  await expect(page.getByRole('alert')).toHaveText(problems.alreadyRetired.detail)
  await expect(listedCodes(page)).toHaveCount(3)
})

test('reports a plan that no longer exists, and reloads', async ({ page }) => {
  await askToRetire(page)
  resetPlans(examplePlans.slice(1))

  await confirm(page)

  await expect(page.getByRole('alert')).toHaveText(problems.planNotFound.detail)
  await expect(listedCodes(page)).toHaveCount(3)
})

for (const [name, answer, message] of [
  ['a forbidden operator', fulfillProblem(problems.forbidden), problems.forbidden.detail],
  ['an unknown user', fulfillProblem(problems.unknownUser), fieldProblems.unknownUser.message],
  ['a server error', fulfillProblem(problems.internalError), problems.internalError.detail],
] as const) {
  test(`keeps the plan and explains ${name}`, async ({ page }) => {
    await askToRetire(page)
    await page.route(PLAN_URL, (route) => route.fulfill(answer))

    await confirm(page)

    await expect(page.getByRole('alert')).toHaveText(message)
    await expect(page.getByRole('button', { name: 'Retire PAY_IN_4' })).toBeVisible()
  })
}

test('keeps the plan after a network failure', async ({ page }) => {
  await askToRetire(page)
  await page.route(PLAN_URL, (route) => route.abort())

  await confirm(page)

  await expect(page.getByRole('alert')).toContainText('Could not reach the server')
  await expect(listedCodes(page)).toHaveCount(4)
})

test('keeps every column in place while asking for confirmation', async ({ page, viewport }) => {
  test.skip(viewport!.width <= 960, 'Narrow screens show cards.')
  await openPanel(page)
  const widths = () =>
    page
      .getByRole('columnheader')
      .evaluateAll((headers) => headers.map((header) => Math.round(header.clientWidth)))
  const before = await widths()

  await page.getByRole('button', { name: 'Retire PAY_IN_4' }).click()
  await expect(page.getByRole('button', { name: 'Yes, retire' })).toBeVisible()

  expect(await widths()).toEqual(before)
})
