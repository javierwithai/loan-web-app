import { expect, fulfillProblem, problems, test } from './fixtures'

const USER_URL = '**/loan-app/v1/users/1000'
const LOANS_URL = '**/loan-app/v1/users/1000/loans'

type Page = Parameters<Parameters<typeof test>[2]>[0]['page']

async function openCustomer(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Customer', exact: true }).click()
}

test('welcomes the customer with their information and lists their loans', async ({ page }) => {
  await openCustomer(page)

  const welcome = page.getByRole('region', { name: 'Welcome, Lucía Fernández' })
  await expect(welcome).toContainText('lucia.fernandez@example.com')
  await expect(welcome).toContainText('$1,500.00')
  await expect(page.getByRole('rowheader')).toHaveText(['Loan 2', 'Loan 1'])
  // Each plan by its name, not its code.
  await expect(page.getByRole('row', { name: /Loan 2/ })).toContainText('3 months')
  await expect(page.getByRole('row', { name: /Loan 1/ })).toContainText('Pay in 4')
  // Nothing is left on the screen for the installments of a closed loan.
  await expect(page.locator('tbody tr:visible')).toHaveCount(2)
})

test('opens and closes the installments of a loan with the keyboard', async ({ page }) => {
  await openCustomer(page)
  const button = page.getByRole('button', { name: /installments of loan 2$/ })

  await button.focus()
  await page.keyboard.press('Enter')

  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await expect(button).toHaveText('Hide installments')
  const table = page.getByRole('table', { name: 'Installments of loan 2' })
  await expect(table).toContainText('Paid')
  await expect(table).toContainText('Not paid')

  await page.keyboard.press('Enter')
  await expect(table).toHaveCount(0)
})

test('indents the installments inside their loan on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await openCustomer(page)
  await page.getByRole('button', { name: 'Show installments of loan 2' }).click()

  const loan = page.getByRole('rowheader', { name: 'Loan 2' })
  const table = page.getByRole('table', { name: 'Installments of loan 2' })
  const due = table.locator('td[data-label="Due date"]').first()
  await expect(due).toBeVisible()
  const [loanBox, dueBox] = await Promise.all([loan.boundingBox(), due.boundingBox()])
  // Further in than the loan's own text, past the number of the installment.
  expect(dueBox!.x).toBeGreaterThan(loanBox!.x + 40)
})

test('says when there are no loans', async ({ page }) => {
  await page.route(LOANS_URL, (route) => route.fulfill({ json: [] }))
  await openCustomer(page)

  await expect(page.getByText('You have no loans yet.')).toBeVisible()
})

for (const [what, url, problem] of [
  ['details', USER_URL, problems.unknownUser],
  ['details', USER_URL, problems.forbidden],
  ['details', USER_URL, problems.userNotFound],
  ['loans', LOANS_URL, problems.unknownUser],
  ['loans', LOANS_URL, problems.forbidden],
  ['loans', LOANS_URL, problems.internalError],
] as const) {
  test(`shows the backend sentence for ${problem.code} on the ${what}`, async ({ page }) => {
    await page.route(url, (route) => route.fulfill(fulfillProblem(problem)))
    await openCustomer(page)

    const sentence = 'errors' in problem && problem.errors ? problem.errors[0].message : problem.detail
    await expect(page.getByRole('alert')).toHaveText(sentence)
  })
}

test('tells the user when the server cannot be reached', async ({ page }) => {
  await page.route(LOANS_URL, (route) => route.abort())
  await openCustomer(page)

  await expect(page.getByRole('alert')).toContainText('Could not reach the server.')
})
