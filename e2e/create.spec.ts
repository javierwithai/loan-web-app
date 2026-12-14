import {
  createButton,
  expect,
  fillPlan,
  listedCodes,
  openPanel,
  PLANS_URL,
  problem,
  test,
} from './fixtures'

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
  expect((await request.allHeaders())['requesting-operator-id']).toBe('1')
  await expect(page.getByText('PAY_IN_2 was created.')).toBeVisible()
  await expect(listedCodes(page)).toContainText(['PAY_IN_2'])
  await expect(page.getByLabel(code)).toHaveValue('')
})

test('shows every problem at once and sends nothing', async ({ page }) => {
  await openPanel(page)
  let posts = 0
  page.on('request', (request) => (posts += request.method() === 'POST' ? 1 : 0))

  await createButton(page).click()

  for (const label of [code, 'Name shown to customers', 'Installments', 'APR (%)']) {
    await expect(page.getByLabel(label)).toHaveAttribute('aria-invalid', 'true')
  }
  await expect(page.getByLabel('Minimum purchase (USD)')).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByLabel('Maximum purchase (USD)')).toHaveAttribute('aria-invalid', 'true')
  expect(posts).toBe(0)
})

for (const [label, value, message] of [
  [code, 'pay in 4', /capital letters/],
  ['Name shown to customers', '   ', /must not be blank/i],
  ['Installments', '61', /between 1 and 60/],
  ['APR (%)', '36.01', /between 0 and 36/],
  ['Minimum purchase (USD)', '0', /greater than 0/],
  ['Maximum purchase (USD)', '20', /greater than the minimum/],
] as const) {
  test(`rejects an invalid value: ${label}`, async ({ page }) => {
    await openPanel(page)
    await fillPlan(page, { [label]: value })

    await createButton(page).click()

    await expect(page.getByLabel(label)).toHaveAccessibleDescription(message)
  })
}

test('reports a code already used, until the code changes', async ({ page }) => {
  await openPanel(page)
  await fillPlan(page, { Code: 'PAY_IN_4' })

  await createButton(page).click()

  await expect(page.getByLabel(code)).toHaveAccessibleDescription(/PAY_IN_4 already exists/)
  await page.getByLabel(code).fill('PAY_IN_4_B')
  await expect(page.getByText(/already exists/)).toHaveCount(0)
})

test("reports a retired plan's code as used too", async ({ page }) => {
  await openPanel(page)
  await page.getByRole('button', { name: 'Retire MONTHS_3' }).click()
  await page.getByRole('button', { name: 'Yes, retire' }).click()
  await expect(page.getByText('MONTHS_3 was retired.')).toBeVisible()
  await fillPlan(page, { Code: 'MONTHS_3' })

  await createButton(page).click()

  await expect(page.getByLabel(code)).toHaveAccessibleDescription(/MONTHS_3 already exists/)
})

test("puts the backend's field errors next to their fields", async ({ page }) => {
  const fields = ['code', 'name', 'installments', 'aprBasisPoints', 'maxAmount']
  await openPanel(page)
  await page.route(PLANS_URL, (route) =>
    route.fulfill(
      problem(
        400,
        'VALIDATION_FAILED',
        'The request has 5 invalid fields.',
        fields.map((field) => ({ field, code: 'INVALID', message: `Server says no to ${field}.` })),
      ),
    ),
  )
  await fillPlan(page)

  await createButton(page).click()

  for (const field of fields) {
    await expect(page.getByText(`Server says no to ${field}.`)).toBeVisible()
  }
  await expect(page.getByRole('alert')).toHaveCount(0)
})

for (const [name, answer, message] of [
  [
    'a header problem',
    problem(400, 'VALIDATION_FAILED', 'Invalid request.', [
      { field: 'Requesting-Operator-Id', code: 'REQUIRED', message: 'Header is required.' },
    ]),
    'Invalid request. Requesting-Operator-Id: Header is required.',
  ],
  ['a forbidden operator', problem(403, 'FORBIDDEN', 'Not allowed.'), 'Not allowed.'],
  ['a server error', problem(500, 'UNKNOWN', 'Something broke.'), 'Something broke.'],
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

test('compares a draft with the active plans', async ({ page }) => {
  await openPanel(page)
  const comparison = page.getByRole('region', { name: 'Compared with active plans' })
  await expect(comparison).toContainText('Fill in the terms or the amounts')

  await fillPlan(page, {
    Installments: '4',
    'APR (%)': '0',
    'Minimum purchase (USD)': '20',
    'Maximum purchase (USD)': '100',
  })
  await expect(comparison).toContainText('frequency and APR as: PAY_IN_4.')
  await expect(comparison).toContainText('sharing part of this range: MONTHS_3, PAY_IN_4.')
  await expect(comparison).toContainText('only this plan would cover: $20.00 – $49.99.')

  await fillPlan(page, {
    Installments: '24',
    'Minimum purchase (USD)': '20000',
    'Maximum purchase (USD)': '30000',
  })
  await expect(comparison).toContainText('No active plan has these installments')
  await expect(comparison).toContainText('No active plan accepts any amount in this range.')
})
