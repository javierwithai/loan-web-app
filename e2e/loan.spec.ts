import { expect, fulfillProblem, problems, QUOTES_URL, test } from './fixtures'

const LOANS_URL = '**/loan-app/v1/users/1000/loans'
const DECISION_URL = '**/loan-app/v1/users/1000/credit-decisions*'

type Page = Parameters<Parameters<typeof test>[2]>[0]['page']

async function openPopup(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Customer', exact: true }).click()
  await page.getByRole('button', { name: 'Take a new loan' }).click()
}

const popup = (page: Page) => page.getByRole('dialog', { name: 'Take a new loan' })
const amountField = (page: Page) => page.getByLabel('What quantity do you want to finance? (USD)')
const press = (page: Page, name: string) => popup(page).getByRole('button', { name, exact: true }).click()

async function enterAmount(page: Page, amount: string) {
  await amountField(page).fill(amount)
  await press(page, 'Continue')
}

async function toSummary(page: Page) {
  await openPopup(page)
  await enterAmount(page, '300')
  await press(page, 'Select 3 months')
  await expect(popup(page).getByRole('table', { name: 'Payment schedule' })).toBeVisible()
  await press(page, 'Continue')
}

test('takes a new loan, which appears in the list', async ({ page }) => {
  await toSummary(page)

  await expect(popup(page).getByRole('region', { name: 'Summary' })).toContainText('$300.00')
  await press(page, 'I want it')

  await expect(popup(page)).toBeHidden()
  await expect(page.getByRole('rowheader')).toHaveText(['Loan 3', 'Loan 2', 'Loan 1'])
})

test('takes a loan with the keyboard, keeping focus in the popup', async ({ page }) => {
  // Opened from the keyboard: Safari gives no focus to a button that is clicked, so there would be none to give back.
  await page.goto('/')
  await page.getByRole('button', { name: 'Customer', exact: true }).click()
  await page.getByRole('button', { name: 'Take a new loan' }).focus()
  await page.keyboard.press('Enter')
  await amountField(page).focus()
  await page.keyboard.type('300')
  await page.keyboard.press('Enter')

  const select = popup(page).getByRole('button', { name: 'Select 3 months' })
  await expect(select).toBeVisible()
  await select.focus()
  await page.keyboard.press('Enter')
  const next = popup(page).getByRole('button', { name: 'Continue' })
  await expect(next).toBeVisible()
  await next.focus()
  await page.keyboard.press('Enter')

  await expect(popup(page).locator(':focus')).toHaveCount(1)
  await popup(page).getByRole('button', { name: 'I want it' }).focus()
  await page.keyboard.press('Enter')
  await expect(popup(page)).toBeHidden()
  await expect(page.getByRole('button', { name: 'Take a new loan' })).toBeFocused()
})

test('goes back a step at a time and starts again once closed', async ({ page }) => {
  await toSummary(page)

  await press(page, 'Back')
  await expect(popup(page).getByRole('region', { name: 'Your quote' })).toBeVisible()
  await press(page, 'Back')
  await expect(amountField(page)).toHaveValue('300')

  await page.keyboard.press('Escape')
  await expect(popup(page)).toBeHidden()
  await page.getByRole('button', { name: 'Take a new loan' }).click()
  await expect(amountField(page)).toHaveValue('')
})

for (const [amount, sentence] of [
  ['2000', 'The purchase amount is more than your available credit of $1,500.00.'],
  ['', 'Enter the purchase amount.'],
  ['abc', 'The purchase amount must be a number.'],
  ['0', 'The purchase amount must be greater than $0.00.'],
]) {
  test(`stays on the first step with "${amount}"`, async ({ page }) => {
    await openPopup(page)
    await enterAmount(page, amount)

    await expect(popup(page).getByText(sentence)).toBeVisible()
    await expect(popup(page).locator('[aria-current="step"]')).toContainText('Amount')
  })
}

test('shows why the decision could not be asked', async ({ page }) => {
  await page.route(DECISION_URL, (route) => route.fulfill(fulfillProblem(problems.userNotFound)))
  await openPopup(page)
  await enterAmount(page, '300')

  await expect(popup(page).getByRole('alert')).toHaveText(problems.userNotFound.detail)
})

test('shows why a quote was refused', async ({ page }) => {
  await page.route(QUOTES_URL, (route) => route.fulfill(fulfillProblem(problems.planRetired)))
  await openPopup(page)
  await enterAmount(page, '300')
  await press(page, 'Select 3 months')

  await expect(popup(page).getByRole('alert')).toHaveText(problems.planRetired.detail)
})

for (const problem of [
  problems.forbidden,
  problems.userNotFound,
  problems.merchantNotFound,
  problems.planNotFound,
  problems.operationAlreadyPerformed,
  problems.planRetired,
  problems.amountNotAllowedForPlan,
  problems.amountTooSmallForPlan,
  problems.creditDeclined,
  problems.internalError,
]) {
  test(`shows the backend sentence for ${problem.code} when the loan is refused`, async ({ page }) => {
    await page.route(LOANS_URL, (route) =>
      route.request().method() === 'POST' ? route.fulfill(fulfillProblem(problem)) : route.fallback(),
    )
    await toSummary(page)
    await press(page, 'I want it')

    await expect(popup(page).getByRole('alert')).toHaveText(problem.detail)
  })
}

test('retries with the same key when the server could not be reached', async ({ page }) => {
  const keys: string[] = []
  await page.route(LOANS_URL, async (route) => {
    if (route.request().method() !== 'POST') {
      return route.fallback()
    }
    keys.push(route.request().headers()['idempotency-key'])
    return keys.length === 1 ? route.abort() : route.fallback()
  })
  await toSummary(page)

  await press(page, 'I want it')
  await expect(popup(page).getByRole('alert')).toContainText('Could not reach the server.')
  await press(page, 'I want it')

  await expect(popup(page)).toBeHidden()
  expect(keys).toHaveLength(2)
  expect(keys[1]).toBe(keys[0])
})
