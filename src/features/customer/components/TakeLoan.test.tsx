import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { StrictMode } from 'react'
import { describe, expect, it } from 'vitest'
import { env } from '../../../config/env'
import { exampleLoans } from '../../../mocks/fixtures/customer'
import { quoteWithInterest } from '../../../mocks/fixtures/quotes'
import { fieldProblems, problems, validationFailed } from '../../../mocks/fixtures/problems'
import { problemResponse } from '../../../mocks/handlers/paymentPlans'
import { server } from '../../../mocks/server'
import { createExampleCustomer } from '../../../test/customer'
import { deferred } from '../../../test/deferred'
import { CustomerPage } from './CustomerPage'

const userUrl = `${env.apiBaseUrl}/v1/users/1000`
const loansUrl = `${userUrl}/loans`
const decisionUrl = `${userUrl}/credit-decisions`
const plansUrl = `${env.apiBaseUrl}/v1/payment-plans`
const quotesUrl = `${env.apiBaseUrl}/v1/quotes`

type User = ReturnType<typeof userEvent.setup>

const popup = () => screen.getByRole('dialog', { name: 'Take a new loan' })
const amountField = () => screen.getByLabelText('What quantity do you want to finance? (USD)')
const button = (name: string) => screen.getByRole('button', { name })
const currentStep = () => within(popup()).getByRole('listitem', { current: 'step' })
const rows = () => screen.queryAllByRole('rowheader', { name: /^Loan/ }).map((row) => row.textContent)

async function open() {
  const user = userEvent.setup()
  render(
    <StrictMode>
      <CustomerPage />
    </StrictMode>,
  )
  await createExampleCustomer(user)
  await screen.findByRole('rowheader', { name: 'Loan 2' })
  await user.click(button('Take a new loan'))
  return user
}

async function enterAmount(user: User, amount: string) {
  if (amount) {
    await user.type(amountField(), amount)
  }
  await user.click(button('Continue'))
}

async function toPlans(user: User, amount = '300') {
  await enterAmount(user, amount)
  await screen.findByRole('button', { name: 'Select 3 months' })
}

async function toSummary(user: User, amount = '300') {
  await toPlans(user, amount)
  await user.click(button('Select 3 months'))
  await screen.findByRole('region', { name: 'Your quote' })
  await user.click(button('Continue'))
}

/** Records what each loan request sends. */
function loanRequests() {
  const sent: { key: string | null; requester: string | null; body: unknown }[] = []
  server.events.on('request:start', ({ request }) => {
    if (request.method === 'POST' && new URL(request.url).pathname.endsWith('/loans')) {
      const copy = request.clone()
      const headers = copy.headers
      void copy.json().then((body) =>
        sent.push({ key: headers.get('Idempotency-Key'), requester: headers.get('Requesting-User-Id'), body }),
      )
    }
  })
  return sent
}

describe('taking a new loan', () => {
  it('opens at the first of three steps, and closes', async () => {
    const user = await open()

    expect(within(popup()).getAllByRole('listitem')).toHaveLength(3)
    expect(currentStep()).toHaveTextContent('Amount')

    await user.click(button('Close'))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('goes from the amount to the loan in the list', async () => {
    const sent = loanRequests()
    const user = await open()

    await toPlans(user)
    expect(currentStep()).toHaveTextContent('Plan')
    await user.click(button('Select 3 months'))
    const quote = await screen.findByRole('region', { name: 'Your quote' })
    expect(within(quote).getByRole('table', { name: 'Payment schedule' })).toBeInTheDocument()
    await user.click(button('Continue'))

    expect(currentStep()).toHaveTextContent('Confirm')
    const summary = screen.getByRole('region', { name: 'Summary' })
    expect(summary).toHaveTextContent('Purchase$300.00')
    expect(summary).toHaveTextContent('Plan3 months')
    expect(within(summary).queryByRole('table')).not.toBeInTheDocument()
    await user.click(button('I want it'))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(rows()).toEqual(['Loan 3', 'Loan 2', 'Loan 1']))
    expect(sent).toEqual([
      {
        key: expect.stringMatching(/^[0-9a-f]{32}$/),
        requester: '1000',
        body: { merchantId: 1, amount: '30000', plan: 'MONTHS_3' },
      },
    ])
  })

  it('starts again each time it is opened', async () => {
    const user = await open()
    await toPlans(user)

    await user.click(button('Close'))
    await user.click(button('Take a new loan'))

    expect(currentStep()).toHaveTextContent('Amount')
    expect(amountField()).toHaveValue('')
  })

  it('shows why an amount is declined and does not go on, until the amount changes', async () => {
    const user = await open()

    await enterAmount(user, '2000')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The purchase amount is more than your available credit of $1,500.00.',
    )
    expect(currentStep()).toHaveTextContent('Amount')

    await user.type(amountField(), '1')

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(amountField()).toHaveFocus()
  })

  it.each([
    ['', fieldProblems.amountRequired],
    ['abc', fieldProblems.amountNotANumber],
    ['0', fieldProblems.amountNotGreater],
  ])('sends "%s" as typed and shows the sentence at the field', async (typed, problem) => {
    const user = await open()

    await enterAmount(user, typed)

    await waitFor(() => expect(amountField()).toHaveAccessibleDescription(problem.message))
    expect(amountField()).toHaveAttribute('aria-invalid', 'true')
  })

  it.each([problems.forbidden, problems.userNotFound, problems.internalError])(
    'shows the sentence for $code on the first step',
    async (problem) => {
      server.use(http.get(decisionUrl, () => problemResponse(problem)))
      const user = await open()

      await enterAmount(user, '300')

      expect(await screen.findByRole('alert')).toHaveTextContent(problem.detail)
      expect(currentStep()).toHaveTextContent('Amount')
    },
  )

  it('asks for the decision once while it is checking', async () => {
    const answer = deferred<void>()
    let asked = 0
    server.use(
      http.get(decisionUrl, async () => {
        asked += 1
        await answer.promise
        return problemResponse(problems.internalError)
      }),
    )
    const user = await open()

    await enterAmount(user, '300')
    await user.click(button('Continue'))
    answer.resolve()

    await screen.findByRole('alert')
    expect(asked).toBe(1)
  })

  it('says the options are loading until the plans arrive', async () => {
    const answer = deferred<void>()
    server.use(
      http.get(plansUrl, async () => {
        await answer.promise
        return HttpResponse.json([])
      }),
    )
    const user = await open()

    await enterAmount(user, '300')

    expect(await screen.findByText('Loading options…')).toBeInTheDocument()
    answer.resolve()
    expect(await screen.findByText('No plan accepts this amount.')).toBeInTheDocument()
  })

  it('shows the sentence when the plans cannot be loaded', async () => {
    server.use(http.get(plansUrl, () => problemResponse(problems.internalError)))
    const user = await open()

    await enterAmount(user, '300')

    expect(await screen.findByRole('alert')).toHaveTextContent(problems.internalError.detail)
  })

  it('says so when no plan accepts the amount', async () => {
    server.use(http.get(plansUrl, () => HttpResponse.json([])))
    const user = await open()

    await enterAmount(user, '300')

    expect(await screen.findByText('No plan accepts this amount.')).toBeInTheDocument()
  })

  it('shows the sentence of a refused quote by its plan', async () => {
    server.use(http.get(quotesUrl, () => problemResponse(problems.planRetired)))
    const user = await open()
    await toPlans(user)

    await user.click(button('Select 3 months'))

    expect(await screen.findByRole('alert')).toHaveTextContent(problems.planRetired.detail)
    expect(screen.queryByRole('region', { name: 'Your quote' })).not.toBeInTheDocument()
  })

  it('names a plan by its code when the quote is for one that was not listed', async () => {
    server.use(http.get(quotesUrl, () => HttpResponse.json({ ...quoteWithInterest, plan: 'OTHER' })))
    const user = await open()
    await toPlans(user)

    await user.click(button('Select 3 months'))

    expect(await screen.findByRole('region', { name: 'Your quote' })).toHaveTextContent('PlanOTHER')
  })

  it('does not go on with a quote while another one is asked for', async () => {
    const answer = deferred<void>()
    const user = await open()
    await toPlans(user)
    await user.click(button('Select 3 months'))
    await screen.findByRole('region', { name: 'Your quote' })
    server.use(
      http.get(quotesUrl, async () => {
        await answer.promise
        return problemResponse(problems.planRetired)
      }),
    )

    await user.click(button('Select Pay in 4'))
    await user.click(button('Continue'))

    expect(currentStep()).toHaveTextContent('Plan')
    answer.resolve()
    expect(await screen.findByRole('alert')).toHaveTextContent(problems.planRetired.detail)
  })

  it('goes back one step at a time, keeping what was chosen', async () => {
    const user = await open()
    await toSummary(user)

    await user.click(button('Back'))
    expect(currentStep()).toHaveTextContent('Plan')
    expect(screen.getByRole('region', { name: 'Your quote' })).toBeInTheDocument()

    await user.click(button('Back'))
    expect(currentStep()).toHaveTextContent('Amount')
    expect(amountField()).toHaveValue('300')
  })

  it.each([
    problems.forbidden,
    problems.userNotFound,
    problems.merchantNotFound,
    problems.planNotFound,
    problems.planRetired,
    problems.amountNotAllowedForPlan,
    problems.amountTooSmallForPlan,
    problems.creditDeclined,
    problems.internalError,
  ])('shows the sentence for $code when the loan is refused', async (problem) => {
    server.use(http.post(loansUrl, () => problemResponse(problem)))
    const user = await open()
    await toSummary(user)

    await user.click(button('I want it'))

    expect(await screen.findByRole('alert')).toHaveTextContent(problem.detail)
    expect(currentStep()).toHaveTextContent('Confirm')

    await user.click(button('Back'))
    await user.click(button('Continue'))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows the sentences of the fields the backend refuses', async () => {
    server.use(http.post(loansUrl, () => problemResponse(validationFailed(fieldProblems.startDateInThePast))))
    const user = await open()
    await toSummary(user)

    await user.click(button('I want it'))

    expect(await screen.findByRole('alert')).toHaveTextContent(fieldProblems.startDateInThePast.message)
  })

  it('retries the same loan with the same key, and another loan with another key', async () => {
    server.use(http.post(loansUrl, () => HttpResponse.error()))
    const sent = loanRequests()
    const user = await open()
    await toSummary(user)

    await user.click(button('I want it'))
    await screen.findByRole('alert')
    await user.click(button('I want it'))
    await waitFor(() => expect(sent).toHaveLength(2))
    await user.click(button('Back'))
    await user.click(button('Select Pay in 4'))
    await screen.findByText('Pay in 4', { selector: 'dd' })
    await user.click(button('Continue'))
    await user.click(button('I want it'))

    await waitFor(() => expect(sent).toHaveLength(3))
    expect(sent[1].key).toBe(sent[0].key)
    expect(sent[2].key).not.toBe(sent[0].key)
  })

  it('reads the loans again when the loan was already taken', async () => {
    const user = await open()
    await toSummary(user)
    server.use(
      http.post(loansUrl, () => problemResponse(problems.operationAlreadyPerformed)),
      http.get(loansUrl, () => HttpResponse.json([{ ...exampleLoans[0], id: 7 }])),
    )

    await user.click(button('I want it'))

    expect(await screen.findByRole('alert')).toHaveTextContent(problems.operationAlreadyPerformed.detail)
    await waitFor(() => expect(rows()).toEqual(['Loan 7']))
  })

  it('sends the loan once however often the button is used', async () => {
    const answer = deferred<void>()
    server.use(
      http.post(loansUrl, async () => {
        await answer.promise
        return HttpResponse.json(exampleLoans[0], { status: 201 })
      }),
    )
    const sent = loanRequests()
    const user = await open()
    await toSummary(user)

    await user.click(button('I want it'))
    await user.click(button('I want it'))
    answer.resolve()

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(sent).toHaveLength(1)
  })

  it('leaves a popup opened again alone when an earlier request succeeds, and reads the loans', async () => {
    const answer = deferred<void>()
    server.use(
      http.post(loansUrl, async () => {
        await answer.promise
        return HttpResponse.json(exampleLoans[0], { status: 201 })
      }),
    )
    const user = await open()
    await toSummary(user)
    await user.click(button('I want it'))
    await user.click(button('Close'))
    await user.click(button('Take a new loan'))
    server.use(http.get(loansUrl, () => HttpResponse.json([])))

    answer.resolve()

    expect(await screen.findByText('You have no loans yet.')).toBeInTheDocument()
    expect(popup()).toBeInTheDocument()
  })
})
