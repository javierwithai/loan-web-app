import { expect, fieldProblems, fulfillProblem, openQuote, problems, QUOTES_URL, test } from './fixtures'

const amount = 'Purchase amount (USD)'
const OPTIONS_URL = '**/loan-app/v1/payment-plans*'

type Page = Parameters<typeof openQuote>[0]

async function seeOptions(page: Page, dollars = '', startDate = '') {
  await page.getByLabel(amount).fill(dollars)
  await page.getByLabel('Start date (optional)').fill(startDate)
  await page.getByRole('button', { name: 'See options' }).click()
}

test('asks only for the purchase and the start date, and shows no options yet', async ({ page }) => {
  await openQuote(page)

  await expect(page.getByLabel(amount)).toBeVisible()
  await expect(page.getByLabel('Start date (optional)')).toBeVisible()
  await expect(page.getByLabel('Payment plan')).toHaveCount(0)
  await expect(page.getByRole('article')).toHaveCount(0)
})

test('shows a card for each plan the backend offers for the amount, with the notice', async ({ page }) => {
  await openQuote(page)

  await seeOptions(page, '60')

  const options = page.getByRole('region', { name: 'Payment options' })
  await expect(options).toContainText('Only valid payment plans for the purchase amount are shown')
  await expect(options.getByRole('article')).toHaveCount(1)
  const card = options.getByRole('article')
  await expect(card.getByRole('heading', { name: 'Pay in 4' })).toBeVisible()
  await expect(card).toContainText('4 installments · Every 2 weeks')
  await expect(card).toContainText('Interest rate: 0.00%')
  await expect(card).toContainText('from $50.00 up to $1,000.00')
  await expect(card.getByRole('button', { name: 'Select Pay in 4' })).toHaveText('Select')
})

test('shows every plan in a grid when no amount is typed', async ({ page }) => {
  await openQuote(page)

  await seeOptions(page)

  await expect(page.getByRole('article')).toHaveCount(4)
})

test('selecting an option shows the quote of the spec example, in view', async ({ page }) => {
  await openQuote(page)
  await seeOptions(page, '300', '2026-03-20')

  await page.getByRole('button', { name: 'Select 3 months' }).click()

  const result = page.getByRole('region', { name: 'Your quote' })
  await expect(result.getByRole('row')).toHaveCount(4)
  await expect(result.getByRole('row', { name: /April 30, 2026/ })).toContainText('$100.00')
  await expect(result.getByRole('status')).toContainText('fewer than 15 days are left in March')
  await expect(result).toContainText('$300.00')
  // The plan is shown by its name, not its code.
  await expect(result.getByText('Plan', { exact: true }).locator('xpath=following-sibling::dd')).toHaveText('3 months')
  await expect(result).toBeInViewport()
  // The page moves, smoothly, until the panel is at the top.
  await expect.poll(async () => (await result.boundingBox())!.y).toBeLessThan(40)
})

test('moves the page so the options panel is at the top', async ({ page }) => {
  await openQuote(page)

  await seeOptions(page, '60')

  const options = page.getByRole('region', { name: 'Payment options' })
  await expect(options).toBeVisible()
  await expect.poll(async () => (await options.boundingBox())!.y).toBeLessThan(40)
})

test('an empty purchase shows the error above the button and does not move the page', async ({ page }) => {
  await openQuote(page)
  await seeOptions(page)
  const options = page.getByRole('region', { name: 'Payment options' })
  await expect(page.getByRole('article')).toHaveCount(4)
  // Wait for the page to finish moving to the options, and bring the button into view ourselves, so that the only
  // thing that could move the page after this is the app.
  await expect.poll(async () => (await options.boundingBox())!.y).toBeLessThan(40)
  const button = page.getByRole('button', { name: 'Select Pay in 4' })
  await button.scrollIntoViewIfNeeded()
  const before = await page.evaluate(() => window.scrollY)

  await button.click()

  await expect(page.getByRole('article').getByRole('alert')).toHaveText('Enter the purchase amount.')
  await expect(page.getByRole('region', { name: 'Your quote' })).toHaveCount(0)
  // The app's own move takes about a second, so wait longer than that before checking that it did not happen.
  await page.waitForTimeout(1500)
  expect(await page.evaluate(() => window.scrollY)).toBe(before)
})

test('uses the start date as it is when an option is selected, without asking for the options again', async ({
  page,
}) => {
  await openQuote(page)
  await seeOptions(page, '200')
  const searches: string[] = []
  await page.route(QUOTES_URL, async (route) => {
    searches.push(new URL(route.request().url()).search)
    await route.fallback()
  })
  await page.getByRole('button', { name: 'Select Pay in 4' }).click()
  await expect(page.getByRole('region', { name: 'Your quote' })).toBeVisible()

  await page.getByLabel('Start date (optional)').fill('2030-01-01')
  await page.getByRole('button', { name: 'Select 3 months' }).click()

  await expect.poll(() => searches).toEqual([
    '?amount=20000&plan=PAY_IN_4',
    '?amount=20000&plan=MONTHS_3&startDate=2030-01-01',
  ])
})

test('fades the quote away when a new amount is typed', async ({ page }) => {
  await openQuote(page)
  await seeOptions(page, '200')
  await page.getByRole('button', { name: 'Select Pay in 4' }).click()
  await expect(page.getByRole('region', { name: 'Your quote' })).toBeVisible()

  await page.getByLabel(amount).fill('2000')

  await expect(page.getByRole('region', { name: 'Your quote' })).toHaveCount(0)
})

test('the Select button keeps its place and focus while the quote is calculated', async ({ page }) => {
  await openQuote(page)
  await seeOptions(page, '200')
  await page.route(QUOTES_URL, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    await route.fallback()
  })
  const button = page.getByRole('button', { name: 'Select Pay in 4' })
  await button.scrollIntoViewIfNeeded()
  const before = await button.boundingBox()

  // By keyboard: Safari does not focus a button that is clicked.
  await button.focus()
  await page.keyboard.press('Enter')

  await expect(page.getByText('Calculating your quote…')).toBeVisible()
  expect(await button.boundingBox()).toEqual(before)
  await expect(button).toBeFocused()
  await expect(page.getByRole('region', { name: 'Your quote' })).toBeVisible()
})

test('shows the quote summary in two rows, the totals under the facts', async ({ page, viewport }) => {
  await openQuote(page)
  await seeOptions(page, '200')
  await page.getByRole('button', { name: 'Select Pay in 4' }).click()

  const result = page.getByRole('region', { name: 'Your quote' })
  await expect(result).toBeVisible()
  const pay = (await result.getByText('Total to pay').boundingBox())!
  const interest = (await result.getByText('Total interest').boundingBox())!
  const purchase = (await result.getByText('Purchase', { exact: true }).boundingBox())!
  expect(pay.y).toBeGreaterThan(purchase.y)
  if (viewport!.width >= 960) {
    // Side by side, with Total interest to the right.
    expect(interest.x).toBeGreaterThan(pay.x)
    expect(Math.abs(interest.y - pay.y)).toBeLessThan(40)
  } else if (viewport!.width <= 400) {
    // On a phone the totals wrap, one under the other. In between, it depends on the room.
    expect(interest.y).toBeGreaterThan(pay.y)
  }
})

test('fades the options away when a new amount is typed', async ({ page }) => {
  await openQuote(page)
  await seeOptions(page, '60')
  await expect(page.getByRole('article')).toHaveCount(1)

  await page.getByLabel(amount).fill('600')

  await expect(page.getByRole('article')).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Payment options' })).toHaveCount(0)
})

test('shows what the backend says about an amount that is not a number', async ({ page }) => {
  await openQuote(page)

  await seeOptions(page, 'abc')

  await expect(page.getByLabel(amount)).toHaveAccessibleDescription('The purchase amount must be a number.')
  await expect(page.getByRole('article')).toHaveCount(0)
})

test('says when no plan accepts the amount', async ({ page }) => {
  await openQuote(page)

  await seeOptions(page, '1')

  await expect(page.getByText('No plan accepts this amount.')).toBeVisible()
})

test('shows the backend sentence when the options cannot be loaded', async ({ page }) => {
  await openQuote(page)
  await page.route(OPTIONS_URL, (route) => route.fulfill(fulfillProblem(problems.internalError)))

  await seeOptions(page, '60')

  await expect(page.getByRole('alert')).toHaveText(problems.internalError.detail)
})

test('tells the user when the server cannot be reached for the options', async ({ page }) => {
  await openQuote(page)
  await page.route(OPTIONS_URL, (route) => route.abort())

  await seeOptions(page, '60')

  await expect(page.getByRole('alert')).toContainText('Could not reach the server.')
})

for (const problem of [
  problems.planNotFound,
  problems.planRetired,
  problems.amountNotAllowedForPlan,
  problems.amountTooSmallForPlan,
  problems.internalError,
]) {
  test(`shows the backend sentence for ${problem.code} above the Select button, with no quote panel`, async ({ page }) => {
    await openQuote(page)
    await seeOptions(page, '200')
    await page.route(QUOTES_URL, (route) => route.fulfill(fulfillProblem(problem)))

    await page.getByRole('button', { name: 'Select Pay in 4' }).click()

    await expect(page.getByRole('article').getByRole('alert')).toHaveText(problem.detail)
    await expect(page.getByRole('region', { name: 'Your quote' })).toHaveCount(0)
  })
}

test('shows the sentence about a past start date above the Select button', async ({ page }) => {
  await openQuote(page)
  await seeOptions(page, '200', '2020-01-01')
  await page.route(QUOTES_URL, (route) =>
    route.fulfill(
      fulfillProblem({
        status: 400,
        title: 'Bad Request',
        code: 'VALIDATION_FAILED',
        detail: 'Please correct 1 field.',
        errors: [fieldProblems.startDateInThePast],
      }),
    ),
  )

  await page.getByRole('button', { name: 'Select Pay in 4' }).click()

  await expect(page.getByRole('article').getByRole('alert')).toHaveText('The start date cannot be in the past.')
})

test('tells the user when the server cannot be reached for the quote', async ({ page }) => {
  await openQuote(page)
  await seeOptions(page, '200')
  await page.route(QUOTES_URL, (route) => route.abort())

  await page.getByRole('button', { name: 'Select Pay in 4' }).click()

  await expect(page.getByRole('alert')).toContainText('Could not reach the server.')
})

test('switches panels with the keyboard and keeps what was typed', async ({ page }) => {
  await openQuote(page)
  await page.getByLabel(amount).fill('42')

  await page.getByRole('button', { name: 'Operator' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1, name: 'Operator panel' })).toBeVisible()
  await expect(page.getByRole('table')).toBeVisible()
  await page.getByRole('button', { name: 'Public' }).focus()
  await page.keyboard.press('Enter')

  await expect(page.getByLabel(amount)).toHaveValue('42')
})

test('the public panel welcomes, explains, lets the visitor try a quote and goes to the customer section', async ({ page }) => {
  await openQuote(page)

  await expect(page.getByRole('heading', { name: 'Welcome to the loan app' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Here is how it works, simple!' })).toBeVisible()
  await seeOptions(page, '300')
  await expect(page.getByRole('region', { name: 'Payment options' })).toBeVisible()

  await page.getByRole('button', { name: 'Go to customer section' }).click()

  await expect(page.getByRole('heading', { level: 1, name: 'Customer panel' })).toBeVisible()
})
