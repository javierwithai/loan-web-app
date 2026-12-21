import {
  createButton,
  expect,
  fieldProblems,
  fillPlan,
  fulfillProblem,
  listedCodes,
  openPanel,
  openPlanForm,
  PLANS_URL,
  problems,
  test,
  validationFailed,
} from './fixtures'
import { codeAlreadyExists } from '../src/mocks/fixtures/problems'

const code = 'Code (for example PAY_IN_4)'

test('creates a plan with the right values and lists it', async ({ page }) => {
  await openPanel(page)
  await fillPlan(page)
  await page.getByLabel('Frequency').selectOption('MONTHLY')
  const sent = page.waitForRequest((request) => request.method() === 'POST')

  await createButton(page).click()

  const request = await sent
  expect(request.postDataJSON()).toEqual({
    code: 'PAY_IN_2',
    name: 'Pay in 2',
    installments: 2,
    frequency: 'MONTHLY',
    aprBasisPoints: 1250,
    minAmount: 2000,
    maxAmount: 30050,
  })
  expect((await request.allHeaders())['requesting-user-id']).toBe('1')
  await expect(page.getByText('PAY_IN_2 was created.')).toBeVisible()
  await expect(listedCodes(page)).toContainText(['PAY_IN_2'])
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByLabel(code)).toHaveValue('')
})

test('sends an empty form and shows every sentence the backend has for it', async ({ page }) => {
  await openPanel(page)
  await openPlanForm(page)
  const sent = page.waitForRequest((request) => request.method() === 'POST')

  await createButton(page).click()

  expect((await sent).postDataJSON()).toEqual({ code: '', name: '', frequency: 'BIWEEKLY' })
  for (const [label, sentence] of [
    [code, 'Enter the plan code.'],
    ['Name shown to customers', 'Enter the plan name.'],
    ['Installments', 'Enter the number of installments.'],
    ['APR (%)', 'Enter the interest rate.'],
    ['Minimum purchase (USD)', 'Enter the minimum purchase.'],
    ['Maximum purchase (USD)', 'Enter the maximum purchase.'],
  ]) {
    await expect(page.getByRole('textbox', { name: label })).toHaveAccessibleDescription(sentence)
  }
  await expect(page.getByRole('alert')).toHaveCount(0)
})

// What the form cannot convert goes to the backend as typed.
for (const [label, field, value, problem] of [
  ['Installments', 'installments', 'four', fieldProblems.installmentsInvalid],
  ['APR (%)', 'aprBasisPoints', 'abc', { code: 'INVALID', message: 'Choose a valid interest rate.' }],
  ['Minimum purchase (USD)', 'minAmount', '1,000', fieldProblems.minAmountNotGreater],
  ['Maximum purchase (USD)', 'maxAmount', '1.234', fieldProblems.maxAmountNotGreater],
] as const) {
  test(`sends ${label} as typed when it cannot be converted`, async ({ page }) => {
    await openPanel(page)
    await page.route(PLANS_URL, (route) =>
      route.fulfill(fulfillProblem(validationFailed({ ...problem, field }))),
    )
    await fillPlan(page, { [label]: value })
    const sent = page.waitForRequest((request) => request.method() === 'POST')

    await createButton(page).click()

    expect((await sent).postDataJSON()).toHaveProperty(field, value)
    await expect(page.getByRole('textbox', { name: label })).toHaveAccessibleDescription(problem.message)
  })
}

test('sends values that break business rules and shows the backend sentences next to the fields', async ({
  page,
}) => {
  const answer = validationFailed(
    fieldProblems.codeFormat,
    fieldProblems.installmentsOutOfRange,
    fieldProblems.aprOutOfRange,
    fieldProblems.maxAmountNotGreater,
  )
  await openPanel(page)
  await page.route(PLANS_URL, (route) => route.fulfill(fulfillProblem(answer)))
  await fillPlan(page, {
    Code: 'bad code',
    Installments: '0',
    'APR (%)': '40',
    'Maximum purchase (USD)': '20',
  })
  const sent = page.waitForRequest((request) => request.method() === 'POST')

  await createButton(page).click()

  expect((await sent).postDataJSON()).toMatchObject({ installments: 0, aprBasisPoints: 4000 })
  for (const { message } of answer.errors!) {
    await expect(page.getByText(message)).toBeVisible()
  }
  await expect(page.getByLabel('APR (%)')).toHaveAccessibleDescription(
    fieldProblems.aprOutOfRange.message,
  )
  await expect(page.getByText(answer.detail)).toHaveCount(0)
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('reports a code already used, until the code changes', async ({ page }) => {
  await openPanel(page)
  await fillPlan(page, { Code: 'PAY_IN_4' })

  await createButton(page).click()

  await expect(page.getByLabel(code)).toHaveAccessibleDescription(codeAlreadyExists('PAY_IN_4').detail)
  await page.getByLabel(code).fill('PAY_IN_4_B')
  await expect(page.getByText(codeAlreadyExists('PAY_IN_4').detail)).toHaveCount(0)
})

test("reports a retired plan's code as used too", async ({ page }) => {
  await openPanel(page)
  await page.getByRole('button', { name: 'Retire MONTHS_3' }).click()
  await page.getByRole('button', { name: 'Yes, retire' }).click()
  await expect(page.getByText('MONTHS_3 was retired.')).toBeVisible()
  await fillPlan(page, { Code: 'MONTHS_3' })

  await createButton(page).click()

  await expect(page.getByLabel(code)).toHaveAccessibleDescription(codeAlreadyExists('MONTHS_3').detail)
})

for (const [name, answer, message] of [
  ['an unknown user', fulfillProblem(problems.unknownUser), fieldProblems.unknownUser.message],
  [
    'a request that could not be read',
    fulfillProblem(validationFailed(fieldProblems.unreadableBody)),
    fieldProblems.unreadableBody.message,
  ],
  ['a forbidden operator', fulfillProblem(problems.forbidden), problems.forbidden.detail],
  ['a server error', fulfillProblem(problems.internalError), problems.internalError.detail],
] as const) {
  test(`keeps the form and explains ${name}`, async ({ page }) => {
    await openPanel(page)
    await page.route(PLANS_URL, (route) => route.fulfill(answer))
    await fillPlan(page)

    await createButton(page).click()

    await expect(page.getByRole('alert')).toHaveText(message)
    await expect(page.getByLabel(code)).toHaveValue('PAY_IN_2')
  })
}

test('keeps the form after a network failure', async ({ page }) => {
  await openPanel(page)
  await page.route(PLANS_URL, (route) => route.abort())
  await fillPlan(page)

  await createButton(page).click()

  await expect(page.getByRole('alert')).toContainText('Could not reach the server')
  await expect(page.getByLabel(code)).toHaveValue('PAY_IN_2')
})

test('cannot be submitted twice on a slow network', async ({ page }) => {
  await openPanel(page)
  let answer = () => {}
  const held = new Promise<void>((resolve) => (answer = resolve))
  await page.route(PLANS_URL, async (route) => {
    if (route.request().method() === 'POST') {
      await held
    }
    await route.fallback()
  })
  await fillPlan(page)

  await createButton(page).click()

  await expect(page.getByRole('button', { name: 'Creating…' })).toBeDisabled()
  answer()
  await expect(page.getByText('PAY_IN_2 was created.')).toBeVisible()
})

test('opens and closes the popup with the keyboard, returning focus and keeping the values', async ({ page }) => {
  await openPanel(page)
  const opener = page.getByRole('button', { name: 'New plan' })
  const popup = page.getByRole('dialog', { name: 'New plan' })

  // By keyboard: Safari does not focus a button that is clicked.
  await opener.focus()
  await page.keyboard.press('Enter')
  await expect(popup.getByRole('button', { name: 'Close' })).toBeFocused()
  await popup.getByLabel(code).fill('HALF_DONE')
  await page.keyboard.press('Escape')

  await expect(popup).toBeHidden()
  await expect(opener).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(popup.getByLabel(code)).toHaveValue('HALF_DONE')
  await popup.getByRole('button', { name: 'Close' }).click()
  await expect(popup).toBeHidden()
})

test('puts "New plan" in the row of the "Plans" title, at the right corner', async ({ page }) => {
  await openPanel(page)

  const button = (await page.getByRole('button', { name: 'New plan' }).boundingBox())!
  const title = (await page.getByRole('heading', { name: 'Plans', exact: true }).boundingBox())!
  const table = (await page.getByRole('table').boundingBox())!

  expect(button.y).toBeLessThan(title.y + title.height)
  expect(title.y).toBeLessThan(button.y + button.height)
  expect(button.x).toBeGreaterThan(title.x + title.width)
  expect(Math.abs(button.x + button.width - (table.x + table.width))).toBeLessThan(2)
})

test('keeps the whole popup reachable without sideways scrolling', async ({ page }) => {
  await openPanel(page)
  await openPlanForm(page)

  const overflow = await page.getByRole('dialog').evaluate((dialog) => dialog.scrollWidth - dialog.clientWidth)
  expect(overflow).toBe(0)
  await page.getByRole('button', { name: 'Create plan' }).scrollIntoViewIfNeeded()
  await expect(page.getByRole('button', { name: 'Create plan' })).toBeInViewport()
})
