import {
  examplePlans,
  expect,
  fieldProblems,
  fulfillProblem,
  listedCodes,
  openPanel,
  PLANS_URL,
  problems,
  test,
  validationFailed,
} from './fixtures'
import { resetPlans } from '../src/mocks/handlers/paymentPlans'

const ALL = ['MONTHS_12', 'MONTHS_3', 'MONTHS_6', 'PAY_IN_4']
const filter = 'Show plans that accept (USD)'

test('lists the active plans ordered by code', async ({ page }) => {
  await openPanel(page)

  await expect(listedCodes(page)).toHaveText(ALL)
  await expect(page.getByRole('row', { name: /PAY_IN_4/ })).toContainText('$50.00 – $1,000.00')
})

test('sends the sign-in cookie and no operator header for public data', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: 'session', value: 'test', url: baseURL }])
  // Let this request reach the network: WebKit does not report cookies on intercepted requests.
  await page.unroute('**/loan-app/v1/**')
  const answered = page.waitForResponse(PLANS_URL)

  await page.goto('/')

  const headers = await (await answered).request().allHeaders()
  expect(headers.cookie).toContain('session=test')
  expect(headers['requesting-user-id']).toBeUndefined()
})

test('says when there are no plans', async ({ page }) => {
  resetPlans([])

  await page.goto('/')

  await expect(page.getByText('There are no plans yet.')).toBeVisible()
})

test('shows that plans are loading', async ({ page }) => {
  await page.route(PLANS_URL, () => {
    // Never answered.
  })

  await page.goto('/')

  await expect(page.getByText('Loading plans…')).toBeVisible()
})

for (const [name, answer, message] of [
  ['a forbidden operator', fulfillProblem(problems.forbidden), problems.forbidden.detail],
  ['an unknown user', fulfillProblem(problems.unknownUser), fieldProblems.unknownUser.message],
  ['a server error', fulfillProblem(problems.internalError), problems.internalError.detail],
  [
    'a gateway page instead of an API answer',
    { status: 401, contentType: 'text/html', body: '<html></html>' },
    'The request failed (HTTP 401).',
  ],
] as const) {
  test(`explains a failed load: ${name}`, async ({ page }) => {
    await page.route(PLANS_URL, (route) => route.fulfill(answer))

    await page.goto('/')

    await expect(page.getByRole('alert')).toHaveText(message)
  })
}

test('explains a network failure', async ({ page }) => {
  await page.route(PLANS_URL, (route) => route.abort())

  await page.goto('/')

  await expect(page.getByRole('alert')).toContainText('Could not reach the server')
})

test('filters by purchase amount, limits included, and clears', async ({ page }) => {
  await openPanel(page)

  for (const [amount, codes] of [
    ['150', ['MONTHS_3', 'PAY_IN_4']],
    ['50', ['PAY_IN_4']],
    ['1000', ALL],
    ['1000.01', ['MONTHS_12', 'MONTHS_3', 'MONTHS_6']],
  ] as const) {
    await page.getByLabel(filter).fill(amount)
    await page.getByRole('button', { name: 'Apply' }).click()
    await expect(listedCodes(page)).toHaveText([...codes])
  }

  await page.getByLabel(filter).fill('49.99')
  await page.getByLabel(filter).press('Enter')
  await expect(page.getByText('No plan accepts this amount.')).toBeVisible()

  await page.getByRole('button', { name: 'Clear' }).click()
  await expect(listedCodes(page)).toHaveText(ALL)
})

test('shows the backend sentence for text that is not an amount', async ({ page }) => {
  await openPanel(page)

  for (const amount of ['abc', '1.234']) {
    const sent = page.waitForRequest((request) => request.url().includes('amount='))
    await page.getByLabel(filter).fill(amount)
    await page.getByRole('button', { name: 'Apply' }).click()

    expect(new URL((await sent).url()).searchParams.get('amount')).toBe(amount)
    await expect(page.getByRole('alert')).toHaveText(fieldProblems.amountNotANumber.message)
  }
})

test('shows retired plans on request, also together with the filter', async ({ page }) => {
  resetPlans(examplePlans.map((p) => (p.code === 'MONTHS_3' ? { ...p, status: 'RETIRED' } : p)))
  await openPanel(page)
  await expect(listedCodes(page)).toHaveText(['MONTHS_12', 'MONTHS_6', 'PAY_IN_4'])

  await page.getByLabel('Show retired plans').check()
  await expect(listedCodes(page)).toHaveText(ALL)
  const retired = page.getByRole('row', { name: /MONTHS_3/ })
  await expect(retired).toContainText('Retired')
  await expect(retired.getByRole('button')).toHaveCount(0)

  await page.getByLabel(filter).fill('150')
  await page.getByRole('button', { name: 'Apply' }).click()
  await expect(listedCodes(page)).toHaveText(['MONTHS_3', 'PAY_IN_4'])
})

test('refuses retired plans to someone who is not an operator', async ({ page }) => {
  await openPanel(page)
  await page.route(`${PLANS_URL}?status=ALL`, (route) =>
    route.fulfill(fulfillProblem(problems.forbidden)),
  )

  await page.getByLabel('Show retired plans').check()

  await expect(page.getByRole('alert')).toHaveText(problems.forbidden.detail)
})

test('never needs sideways scrolling, and stacks into cards on narrow screens', async ({
  page,
  viewport,
}) => {
  await openPanel(page)

  const layout = await page.getByRole('table').evaluate((table) => ({
    stacked: getComputedStyle(table).display === 'block',
    tableOverflow: table.parentElement!.scrollWidth - table.parentElement!.clientWidth,
    pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }))

  expect(layout).toEqual({ stacked: viewport!.width <= 960, tableOverflow: 0, pageOverflow: 0 })
  await expect(page.getByRole('button', { name: 'Retire PAY_IN_4' })).toBeVisible()
})

test('centers every column header and value in the table layout', async ({ page, viewport }) => {
  test.skip(viewport!.width <= 960, 'Narrow screens show cards.')
  await openPanel(page)

  const alignments = await page
    .getByRole('table')
    .locator('th, td')
    .evaluateAll((cells) => cells.map((cell) => getComputedStyle(cell).textAlign))

  expect(new Set(alignments)).toEqual(new Set(['center']))
})

test('removes a mock worker left in the browser when mocks are off', async ({ page }) => {
  await openPanel(page)
  const registrations = () =>
    page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('/mockServiceWorker.js')
    await navigator.serviceWorker.ready
  })
  expect(await registrations()).toBe(1)

  await page.reload()

  await expect.poll(registrations).toBe(0)
})

test('shows the backend sentence for a filter amount it rejects', async ({ page }) => {
  await openPanel(page)
  await page.route(`${PLANS_URL}?amount=0`, (route) =>
    route.fulfill(fulfillProblem(validationFailed(fieldProblems.amountNotGreater))),
  )

  await page.getByLabel(filter).fill('0')
  await page.getByRole('button', { name: 'Apply' }).click()

  await expect(page.getByRole('alert')).toHaveText(fieldProblems.amountNotGreater.message)
})
