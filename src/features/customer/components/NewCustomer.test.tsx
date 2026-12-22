import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { env } from '../../../config/env'
import { fieldProblems, problems, validationFailed } from '../../../mocks/fixtures/problems'
import { problemResponse } from '../../../mocks/handlers/paymentPlans'
import { server } from '../../../mocks/server'
import { exampleUser } from '../../../mocks/fixtures/customer'
import { deferred } from '../../../test/deferred'
import { animations, endAnimation } from '../../../test/animations'
import { createExampleCustomer } from '../../../test/customer'
import { CustomerPage } from './CustomerPage'

const usersUrl = `${env.apiBaseUrl}/v1/users`
const popup = () => screen.getByRole('dialog', { name: 'New customer' })
const picker = () => screen.getByRole('combobox', { name: 'Customer' })

async function start() {
  const user = userEvent.setup()
  render(<CustomerPage />)
  return user
}

async function openPopup(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'New customer' }))
}

describe('the customer group of the customer panel', () => {
  it('has a selector and a button as one group, and asks to create a customer when there is none', async () => {
    await start()

    const group = screen.getByRole('region', { name: 'Customers' })
    expect(within(group).getByRole('combobox', { name: 'Customer' })).toBeDisabled()
    expect(within(group).getByRole('combobox', { name: 'Customer' })).toHaveTextContent('No customers yet')
    expect(within(group).getByRole('button', { name: 'New customer' })).toBeEnabled()
    expect(screen.getByRole('status')).toHaveTextContent('There are no customers yet. Create a new customer to begin.')
    expect(screen.queryByRole('region', { name: /Welcome/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Take a new loan' })).not.toBeInTheDocument()
  })

  it('creates a customer from the popup, chooses them and shows their information', async () => {
    const user = await start()
    const bodies: unknown[] = []
    server.events.on('request:start', async ({ request }) => {
      if (request.method === 'POST') {
        bodies.push(await request.clone().json())
      }
    })

    await createExampleCustomer(user)

    expect(await screen.findByRole('region', { name: 'Welcome, Lucía Fernández' })).toBeInTheDocument()
    expect(picker()).toBeEnabled()
    expect(picker()).toHaveTextContent('Lucía Fernández')
    expect(screen.queryByText(/no customers yet/i)).not.toBeInTheDocument()
    // No id: the backend gives it. Everything is sent as it was typed.
    expect(bodies).toEqual([
      { firstName: 'Lucía', lastName: 'Fernández', age: '29', email: 'lucia.fernandez@example.com' },
    ])
  })

  it('sends no id, leaves what is empty out and sends the rest as typed', async () => {
    const user = await start()
    const bodies: unknown[] = []
    server.events.on('request:start', async ({ request }) => {
      if (request.method === 'POST') {
        bodies.push(await request.clone().json())
      }
    })
    await openPopup(user)
    expect(within(popup()).queryByLabelText(/id/i)).not.toBeInTheDocument()

    await user.type(within(popup()).getByLabelText('Age'), 'abc')
    await user.type(within(popup()).getByLabelText('Last name'), 'Gómez')
    await user.click(screen.getByRole('button', { name: 'Create' }))

    expect(await within(popup()).findByLabelText('First name')).toHaveAccessibleDescription('Enter the name.')
    expect(bodies).toEqual([{ lastName: 'Gómez', age: 'abc' }])
  })

  it('shows the backend sentence next to each field, and others for the whole form', async () => {
    const user = await start()
    server.use(
      http.post(usersUrl, () =>
        problemResponse(
          validationFailed(
            { field: 'firstName', code: 'REQUIRED', message: 'Enter the name.' },
            { field: 'email', code: 'REQUIRED', message: 'Enter an email address.' },
            { field: 'email', code: 'INVALID_FORMAT', message: 'The email is not valid.' },
            fieldProblems.unreadableBody,
          ),
        ),
      ),
    )
    await openPopup(user)

    await user.click(screen.getByRole('button', { name: 'Create' }))

    expect(await within(popup()).findByLabelText('First name')).toHaveAccessibleDescription('Enter the name.')
    expect(within(popup()).getByLabelText('Email')).toHaveAccessibleDescription(
      'Enter an email address. The email is not valid.',
    )
    expect(within(popup()).getByRole('alert')).toHaveTextContent(fieldProblems.unreadableBody.message)
    expect(screen.getByRole('button', { name: 'Create' })).toBeEnabled()

    // Typing in a field takes its sentence away.
    await user.type(within(popup()).getByLabelText('First name'), 'A')
    expect(within(popup()).getByLabelText('First name')).not.toHaveAccessibleDescription('Enter the name.')
  })

  it('shows the sentence of an email that is already registered at its field', async () => {
    const user = await start()
    await createExampleCustomer(user)
    await openPopup(user)
    await user.type(within(popup()).getByLabelText('First name'), 'Ana')
    await user.type(within(popup()).getByLabelText('Last name'), 'Díaz')
    await user.type(within(popup()).getByLabelText('Age'), '30')
    await user.type(within(popup()).getByLabelText('Email'), 'LUCIA.FERNANDEZ@example.com')
    await user.click(screen.getByRole('button', { name: 'Create' }))

    expect(await within(popup()).findByLabelText('Email')).toHaveAccessibleDescription(
      problems.emailAlreadyRegistered.detail,
    )
    expect(picker()).toHaveTextContent('Lucía Fernández')
  })

  it('shows the sentence of an id that is already registered for the whole form', async () => {
    const user = await start()
    server.use(http.post(usersUrl, () => problemResponse(problems.userAlreadyRegistered)))
    await openPopup(user)

    await user.click(screen.getByRole('button', { name: 'Create' }))

    expect(await within(popup()).findByRole('alert')).toHaveTextContent(problems.userAlreadyRegistered.detail)
  })

  it.each([problems.internalError, problems.forbidden])('shows the sentence of $code for the whole form', async (problem) => {
    const user = await start()
    server.use(http.post(usersUrl, () => problemResponse(problem)))
    await openPopup(user)

    await user.click(screen.getByRole('button', { name: 'Create' }))

    expect(await within(popup()).findByRole('alert')).toHaveTextContent(problem.detail)
  })

  it('shows a message when the server cannot be reached', async () => {
    const user = await start()
    server.use(http.post(usersUrl, () => HttpResponse.error()))
    await openPopup(user)

    await user.click(screen.getByRole('button', { name: 'Create' }))

    expect(await within(popup()).findByRole('alert')).toHaveTextContent('Could not reach the server.')
  })

  it('cannot be sent twice while it is sending', async () => {
    const user = await start()
    const gate = deferred<void>()
    server.use(
      http.post(usersUrl, async () => {
        await gate.promise
        return problemResponse(problems.internalError)
      }),
    )
    await openPopup(user)

    await user.click(screen.getByRole('button', { name: 'Create' }))

    expect(screen.getByRole('button', { name: 'Creating…' })).toBeDisabled()
    gate.resolve()
    await screen.findByRole('button', { name: 'Create' })
  })

  it('closes the popup with its button, fading out, and keeps what was typed', async () => {
    animations.held = true
    const user = await start()
    await openPopup(user)
    await user.type(within(popup()).getByLabelText('First name'), 'Ana')

    await user.click(within(popup()).getByRole('button', { name: 'Close' }))
    act(() => endAnimation(popup()))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    // What was typed is still there when it opens again.
    await openPopup(user)
    expect(within(popup()).getByLabelText('First name')).toHaveValue('Ana')
  })

  it('changes everything on the page to the customer chosen', async () => {
    const user = await start()
    await createExampleCustomer(user)
    await screen.findByRole('rowheader', { name: 'Loan 2' })
    await openPopup(user)
    for (const [label, text] of [
      ['First name', 'Ana'],
      ['Last name', 'García'],
      ['Age', '30'],
      ['Email', 'ana@example.com'],
    ]) {
      await user.type(within(popup()).getByLabelText(label), text)
    }
    await user.click(screen.getByRole('button', { name: 'Create' }))

    // The new customer is chosen at once, and has no loans.
    expect(await screen.findByRole('region', { name: 'Welcome, Ana García' })).toBeInTheDocument()
    expect(await screen.findByText('You have no loans yet.')).toBeInTheDocument()
    expect(screen.getAllByRole('option', { hidden: true }).map((option) => option.textContent)).toEqual([
      'Lucía Fernández',
      'Ana García',
    ])

    await user.click(picker())
    await user.click(screen.getByRole('option', { name: 'Lucía Fernández' }))

    expect(await screen.findByRole('region', { name: 'Welcome, Lucía Fernández' })).toBeInTheDocument()
    expect(await screen.findByRole('rowheader', { name: 'Loan 2' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Welcome, Ana García' })).not.toBeInTheDocument()
  })

  it('keeps the last customer on the screen until the next one has arrived', async () => {
    const user = await start()
    await createExampleCustomer(user)
    await screen.findByRole('rowheader', { name: 'Loan 2' })
    const gate = deferred<void>()
    server.use(
      http.get(`${env.apiBaseUrl}/v1/users/1001`, async () => {
        await gate.promise
        return HttpResponse.json({ ...exampleUser, id: 1001, firstName: 'Ana', lastName: 'García' })
      }),
    )
    await openPopup(user)
    for (const [label, text] of [
      ['First name', 'Ana'],
      ['Last name', 'García'],
      ['Age', '30'],
      ['Email', 'ana@example.com'],
    ]) {
      await user.type(within(popup()).getByLabelText(label), text)
    }
    await user.click(screen.getByRole('button', { name: 'Create' }))

    await waitFor(() => expect(picker()).toHaveTextContent('Ana García'))
    // Nothing of the new customer yet, and no "loading" in place of the last one.
    expect(screen.getByRole('region', { name: 'Welcome, Lucía Fernández' })).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    gate.resolve()

    expect(await screen.findByRole('region', { name: 'Welcome, Ana García' })).toBeInTheDocument()
  })

  it('fades the customer out before the next one fades in', async () => {
    const user = await start()
    await createExampleCustomer(user)
    await screen.findByRole('rowheader', { name: 'Loan 2' })
    await openPopup(user)
    for (const [label, text] of [
      ['First name', 'Ana'],
      ['Last name', 'García'],
      ['Age', '30'],
      ['Email', 'ana@example.com'],
    ]) {
      await user.type(within(popup()).getByLabelText(label), text)
    }
    animations.held = true
    await user.click(screen.getByRole('button', { name: 'Create' }))

    // Ana is chosen, but Lucía is still on the page, leaving.
    await waitFor(() => expect(picker()).toHaveTextContent('Ana García'))
    const leaving = screen.getByRole('region', { name: 'Welcome, Lucía Fernández' })
    await waitFor(() => expect(leaving.closest('[inert]')).toBeInTheDocument())
    expect(screen.queryByRole('region', { name: 'Welcome, Ana García' })).not.toBeInTheDocument()

    act(() => endAnimation(leaving.closest('[inert]')!))

    expect(await screen.findByRole('region', { name: 'Welcome, Ana García' })).toBeInTheDocument()
    expect(leaving).not.toBeInTheDocument()
  })
})
