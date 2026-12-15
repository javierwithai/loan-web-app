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
  expect((await request.allHeaders())['requesting-user-id']).toBe('1')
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
  ['Installments', '1.5', 'Enter a whole number.'],
  ['APR (%)', 'abc', 'Enter a number with up to 2 decimals.'],
  ['Minimum purchase (USD)', '1,000', 'Enter a number with up to 2 decimals.'],
  ['Maximum purchase (USD)', '1.234', 'Enter a number with up to 2 decimals.'],
] as const) {
  test(`does not send a value it cannot read: ${label}`, async ({ page }) => {
    await openPanel(page)
    await fillPlan(page, { [label]: value })

    await createButton(page).click()

    await expect(page.getByLabel(label)).toHaveAccessibleDescription(message)
  })
}

// The answer below is the real backend's to these values.
test('sends values that break business rules and shows what the backend says', async ({ page }) => {
  const errors = [
    ['code', 'Only capital letters, digits and _, starting with a letter.'],
    ['installments', 'Must be between 1 and 60.'],
    ['aprBasisPoints', 'Must be between 0 and 3600.'],
    ['maxAmount', 'Must be greater than minAmount.'],
  ].map(([field, message]) => ({ field, code: 'INVALID', message }))
  await openPanel(page)
  await page.route(PLANS_URL, (route) =>
    route.fulfill(
      problem(400, 'VALIDATION_FAILED', 'The request has 4 invalid fields.', errors),
    ),
  )
  await fillPlan(page, {
    Code: 'bad code',
    Installments: '0',
    'APR (%)': '40',
    'Maximum purchase (USD)': '20',
  })
  const sent = page.waitForRequest((request) => request.method() === 'POST')

  await createButton(page).click()

  expect((await sent).postDataJSON()).toMatchObject({ installments: 0, aprBasisPoints: 4000 })
  for (const { message } of errors) {
    await expect(page.getByText(message)).toBeVisible()
  }
})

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
      { field: 'Requesting-User-Id', code: 'REQUIRED', message: 'Header is required.' },
    ]),
    'Invalid request. Requesting-User-Id: Header is required.',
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
