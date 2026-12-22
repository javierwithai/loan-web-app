import { act, screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { env } from '../../../config/env'
import { exampleLoans, exampleUser } from '../../../mocks/fixtures/customer'
import { problems } from '../../../mocks/fixtures/problems'
import { problemResponse } from '../../../mocks/handlers/paymentPlans'
import { renderCustomer } from '../../../test/customer'
import { server } from '../../../mocks/server'
import { deferred } from '../../../test/deferred'
import { animations, endAnimation } from '../../../test/animations'

const userUrl = `${env.apiBaseUrl}/v1/users/1000`
const loansUrl = `${userUrl}/loans`

const loanButton = (id: number) => screen.findByRole('button', { name: `Show installments of loan ${id}` })
const installments = (id: number) => screen.getByRole('table', { name: `Installments of loan ${id}` })

describe('CustomerPage', () => {
  it('welcomes the customer by name and shows the rest of their information', async () => {
    await renderCustomer()

    const welcome = await screen.findByRole('region', { name: 'Welcome, Lucía Fernández' })
    expect(welcome).toHaveTextContent('lucia.fernandez@example.com')
    expect(welcome).toHaveTextContent('Age29')
    expect(welcome).toHaveTextContent('Credit limit$1,500.00')
    expect(welcome).toHaveTextContent('Registered (UTC)December 21, 2026')
  })

  it('asks as the customer', async () => {
    const requesters: (string | null)[] = []
    server.events.on('request:start', ({ request }) => {
      if (request.method === 'GET') {
        requesters.push(request.headers.get('Requesting-User-Id'))
      }
    })
    await renderCustomer()

    await loanButton(2)
    await screen.findByRole('region', { name: /Welcome/ })

    // The plans are public: they are asked for, first, without saying who.
    expect(requesters).toEqual([null, '1000', '1000'])
  })

  it('lists the loans in the order the backend gives them', async () => {
    await renderCustomer()
    await loanButton(2)

    const rows = screen.getAllByRole('rowheader')
    expect(rows.map((row) => row.textContent)).toEqual(['Loan 2', 'Loan 1'])
    const row = screen.getByRole('row', { name: /Loan 1/ })
    await waitFor(() => expect(row).toHaveTextContent('Pay in 4'))
    for (const text of ['August 1, 2026', '$200.00', 'Pay in 4', 'Every 2 weeks', '10.00%', '$1.50', '$201.50', 'Active']) {
      expect(row).toHaveTextContent(text)
    }
  })

  it('names each plan, and shows the code of one that is not active any more', async () => {
    server.use(http.get(loansUrl, () => HttpResponse.json([exampleLoans[0], { ...exampleLoans[1], plan: 'OLD_PLAN' }])))
    await renderCustomer()

    await waitFor(() => expect(screen.getByRole('row', { name: /Loan 2/ })).toHaveTextContent('3 months'))
    expect(screen.getByRole('row', { name: /Loan 1/ })).toHaveTextContent('OLD_PLAN')
  })

  it('shows the codes when the plans cannot be listed', async () => {
    server.use(http.get(`${env.apiBaseUrl}/v1/payment-plans`, () => problemResponse(problems.internalError)))
    await renderCustomer()
    await loanButton(2)

    expect(screen.getByRole('row', { name: /Loan 2/ })).toHaveTextContent('MONTHS_3')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('folds the installments away before removing them, and unfolds them again if asked meanwhile', async () => {
    const user = await renderCustomer()
    const button = await loanButton(2)
    animations.held = true
    await user.click(button)
    const table = installments(2)
    const fold = table.parentElement!.parentElement!.parentElement!.parentElement!

    // Unfolding ends, and so does something inside: nothing is removed.
    act(() => endAnimation(fold))
    await user.click(button)
    act(() => endAnimation(table))

    expect(table.closest('tr[inert]')).toBeInTheDocument()

    await user.click(button)
    expect(table.closest('tr[inert]')).not.toBeInTheDocument()

    await user.click(button)
    act(() => endAnimation(fold))
    expect(table).not.toBeInTheDocument()
  })

  it('shows and hides the installments of a loan, each with its state', async () => {
    const user = await renderCustomer()
    const button = await loanButton(2)
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveTextContent(/^Show installments$/)
    expect(screen.getByRole('columnheader', { name: 'Details' })).toBeInTheDocument()
    expect(screen.queryByRole('table', { name: /Installments/ })).not.toBeInTheDocument()

    await user.click(button)

    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveTextContent(/^Hide installments$/)
    expect(button).toHaveAccessibleName('Hide installments of loan 2')
    const [, paid, notPaid, open] = within(installments(2)).getAllByRole('row')
    expect(paid).toHaveTextContent('November 30, 2026$100.00$0.00$100.00Paid')
    expect(notPaid).toHaveTextContent(/Not paid$/)
    expect(open).toHaveTextContent(/\$100\.00$/)
    expect(within(open).getAllByRole('cell').at(-1)).not.toHaveAttribute('data-label')

    await user.click(button)

    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('table', { name: /Installments/ })).not.toBeInTheDocument()
  })

  it('opens each loan on its own, with the keyboard too', async () => {
    const user = await renderCustomer()
    ;(await loanButton(2)).focus()
    await user.keyboard('{Enter}')
    ;(await loanButton(1)).focus()
    await user.keyboard(' ')

    expect(installments(2)).toBeInTheDocument()
    expect(installments(1)).toBeInTheDocument()
  })

  it('says it is loading until the customer has arrived, and then shows everything at once', async () => {
    const gate = deferred<void>()
    server.use(
      http.get(userUrl, async () => {
        await gate.promise
        return HttpResponse.json(exampleUser)
      }),
    )
    await renderCustomer()

    expect(screen.getByText('Loading the customer…')).toHaveAttribute('role', 'status')
    expect(screen.queryByRole('region', { name: /Welcome/ })).not.toBeInTheDocument()
    gate.resolve()

    await loanButton(2)
    expect(screen.getByRole('region', { name: /Welcome/ })).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('says so when there are no loans', async () => {
    server.use(http.get(loansUrl, () => HttpResponse.json([])))
    await renderCustomer()

    expect(await screen.findByText('You have no loans yet.')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it.each([problems.forbidden, problems.userNotFound, problems.internalError])(
    'shows the backend sentence for $code on the details and keeps the loans',
    async (problem) => {
      server.use(http.get(userUrl, () => problemResponse(problem)))
      await renderCustomer()

      expect(await screen.findByRole('alert')).toHaveTextContent(problem.detail)
      expect(await loanButton(2)).toBeInTheDocument()
    },
  )

  it.each([problems.forbidden, problems.internalError])(
    'shows the backend sentence for $code on the loans and keeps the details',
    async (problem) => {
      server.use(http.get(loansUrl, () => problemResponse(problem)))
      await renderCustomer()

      expect(await screen.findByRole('alert')).toHaveTextContent(problem.detail)
      expect(await screen.findByRole('region', { name: /Welcome/ })).toBeInTheDocument()
    },
  )

  it('shows the sentences of a field error as sent', async () => {
    server.use(
      http.get(userUrl, () => problemResponse(problems.unknownUser)),
      http.get(loansUrl, () => HttpResponse.json(exampleLoans)),
    )
    await renderCustomer()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not tell who you are. Please sign in again.',
    )
  })
})
