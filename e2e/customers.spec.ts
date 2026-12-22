import { expect, fillCustomer, fulfillProblem, openCustomerPanel, problems, test } from './fixtures'

const USERS_URL = '**/loan-app/v1/users'

type Page = Parameters<Parameters<typeof test>[2]>[0]['page']

const picker = (page: Page) => page.getByRole('combobox', { name: 'Customer' })
const create = (page: Page) => page.getByRole('button', { name: 'Create', exact: true }).click()

test('asks to create a customer the first time', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Customer', exact: true }).click()

  await expect(picker(page)).toBeDisabled()
  await expect(page.getByRole('button', { name: 'New customer' })).toBeEnabled()
  await expect(page.getByText('There are no customers yet. Create a new customer to begin.')).toBeVisible()
})

test('creates customers and changes the page to the one chosen', async ({ page }) => {
  await openCustomerPanel(page)
  await expect(page.getByRole('region', { name: 'Welcome, Lucía Fernández' })).toBeVisible()

  await fillCustomer(page, {
    'First name': 'Ana',
    'Last name': 'García',
    Age: '30',
    Email: 'ana@example.com',
  })
  await create(page)

  await expect(page.getByRole('region', { name: 'Welcome, Ana García' })).toBeVisible()
  await expect(page.getByText('You have no loans yet.')).toBeVisible()

  await picker(page).click()
  await page.getByRole('option', { name: 'Lucía Fernández' }).click()

  await expect(page.getByRole('region', { name: 'Welcome, Lucía Fernández' })).toBeVisible()
  await expect(page.getByRole('rowheader')).toHaveText(['Loan 2', 'Loan 1'])
})

test('keeps the customers when going to another panel and back', async ({ page }) => {
  await openCustomerPanel(page)

  await page.getByRole('button', { name: 'Operator' }).click()
  await page.getByRole('button', { name: 'Customer', exact: true }).click()

  await expect(picker(page)).toHaveText('Lucía Fernández')
  await expect(page.getByRole('region', { name: 'Welcome, Lucía Fernández' })).toBeVisible()
})

test('closes the popup with Escape and with its button', async ({ page }) => {
  await openCustomerPanel(page)
  const popup = page.getByRole('dialog', { name: 'New customer' })

  // Opened from the keyboard: Safari gives no focus to a button that is clicked, so there would be none to give back.
  await page.getByRole('button', { name: 'New customer' }).focus()
  await page.keyboard.press('Enter')
  await expect(popup).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(popup).toBeHidden()
  await expect(page.getByRole('button', { name: 'New customer' })).toBeFocused()

  await page.getByRole('button', { name: 'New customer' }).click()
  await popup.getByRole('button', { name: 'Close' }).click()
  await expect(popup).toBeHidden()
})

test('shows what the backend says about each field and about the whole form', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Customer', exact: true }).click()
  await page.getByRole('button', { name: 'New customer' }).click()

  const popup = page.getByRole('dialog', { name: 'New customer' })
  // It moves in while it fades in: measure once it has arrived.
  await popup.evaluate((dialog) => Promise.all(dialog.getAnimations().map((animation) => animation.finished)))
  const sizeBefore = await popup.boundingBox()
  const positions = () =>
    Promise.all(
      ['First name', 'Last name', 'Age', 'Email'].map(async (label) => (await popup.getByLabel(label).boundingBox())!.y),
    )
  const fieldsBefore = await positions()
  const buttonBefore = (await popup.getByRole('button', { name: 'Create', exact: true }).boundingBox())!.y
  await create(page)
  await expect(popup.getByText('Enter the email address.')).toBeVisible()
  // The popup keeps its size and everything in it stays where it was when sentences appear.
  // Within a pixel: the browser rounds positions differently while the popup is still moving in.
  expect((await popup.boundingBox())!.height).toBeCloseTo(sizeBefore!.height, 0)
  const fieldsAfter = await positions()
  fieldsBefore.forEach((y, index) => expect(fieldsAfter[index]).toBeCloseTo(y, 0))
  expect((await popup.getByRole('button', { name: 'Create', exact: true }).boundingBox())!.y).toBeCloseTo(buttonBefore, 0)

  await fillCustomer(page)
  await create(page)
  await expect(page.getByRole('region', { name: 'Welcome, Lucía Fernández' })).toBeVisible()

  await fillCustomer(page)
  await create(page)
  await expect(popup.getByText(problems.emailAlreadyRegistered.detail)).toBeVisible()
})

test('shows the answer of the backend when it fails', async ({ page }) => {
  await page.route(USERS_URL, (route) => route.fulfill(fulfillProblem(problems.internalError)))
  await page.goto('/')
  await page.getByRole('button', { name: 'Customer', exact: true }).click()
  await fillCustomer(page)

  await create(page)

  await expect(page.getByRole('alert')).toHaveText(problems.internalError.detail)
  await expect(picker(page)).toBeDisabled()
})
