import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect } from 'vitest'
import { exampleUser } from '../mocks/fixtures/customer'
import { CustomerPage } from '../features/customer/components/CustomerPage'

/** Creates the example customer (user 1000) through the "New customer" popup, as a person would. */
export async function createExampleCustomer(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'New customer' }))
  const popup = screen.getByRole('dialog', { name: 'New customer' })
  const typed = {
    'First name': exampleUser.firstName,
    'Last name': exampleUser.lastName,
    Age: String(exampleUser.age),
    Email: exampleUser.email,
  }
  for (const [label, text] of Object.entries(typed)) {
    await user.type(within(popup).getByLabelText(label), text)
  }
  await user.click(screen.getByRole('button', { name: 'Create' }))
  await waitFor(() =>
    expect(screen.getByRole('combobox', { name: 'Customer' })).toHaveTextContent(
      `${exampleUser.firstName} ${exampleUser.lastName}`,
    ),
  )
}

/** Shows the customer page with the example customer created and chosen. */
export async function renderCustomer() {
  const user = userEvent.setup()
  render(<CustomerPage />)
  await createExampleCustomer(user)
  return user
}
