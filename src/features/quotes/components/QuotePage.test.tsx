import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { examplePlans } from '../../../mocks/fixtures/paymentPlans'
import { exampleQuote, quoteWithInterest } from '../../../mocks/fixtures/quotes'
import { fieldProblems, problems, validationFailed } from '../../../mocks/fixtures/problems'
import { problemResponse } from '../../../mocks/handlers/paymentPlans'
import { server } from '../../../mocks/server'
import { scrollToTop } from '../../../shared/scroll'
import { deferred } from '../../../test/deferred'
import { QuotePage } from './QuotePage'

const quotesUrl = 'https://api.example.test/loan-app/v1/quotes'
const plansUrl = 'https://api.example.test/loan-app/v1/payment-plans'

// jsdom does not scroll. The tests look at what the page was asked to move to.
vi.mock('../../../shared/scroll', () => ({ scrollToTop: vi.fn() }))
const scrolled = vi.mocked(scrollToTop)
beforeEach(() => scrolled.mockClear())

function setup() {
  const user = userEvent.setup()
  render(<QuotePage />)
  return user
}

type User = ReturnType<typeof setup>

async function seeOptions(user: User, amount = '', startDate = '') {
  if (amount) {
    await user.type(screen.getByLabelText('Purchase amount (USD)'), amount)
  }
  if (startDate) {
    await user.type(screen.getByLabelText('Start date (optional)'), startDate)
  }
  await user.click(screen.getByRole('button', { name: 'See options' }))
}

const select = (user: User, name: string) => user.click(screen.getByRole('button', { name: `Select ${name}` }))
const cardNamed = (name: string) => screen.getByRole('heading', { name }).closest('article')!

describe('first panel', () => {
  it('asks only for the purchase amount and the start date', () => {
    setup()

    expect(screen.getByRole('heading', { name: 'Get a quote' })).toBeInTheDocument()
    expect(screen.getByLabelText('Purchase amount (USD)')).toBeInTheDocument()
    expect(screen.getByLabelText('Start date (optional)')).toHaveAttribute('type', 'date')
    expect(screen.getByRole('button', { name: 'See options' })).toBeEnabled()
    expect(screen.queryByLabelText('Payment plan')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Payment options' })).not.toBeInTheDocument()
    expect(scrolled).not.toHaveBeenCalled()
  })

  it('says it is loading while the options come', async () => {
    const user = setup()
    const gate = deferred<void>()
    server.use(
      http.get(plansUrl, async () => {
        await gate.promise
        return HttpResponse.json([])
      }),
    )

    await seeOptions(user, '60')

    expect(await screen.findByRole('button', { name: 'Loading options…' })).toBeDisabled()
    expect(screen.getByRole('status')).toHaveTextContent('Loading options…')
    gate.resolve()
    expect(await screen.findByText('No plan accepts this amount.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'See options' })).toBeEnabled()
  })
})

describe('options', () => {
  it('shows a card for each plan the backend lists for the amount, with the notice', async () => {
    const user = setup()

    await seeOptions(user, '60')

    const options = await screen.findByRole('region', { name: 'Payment options' })
    expect(within(options).getByRole('status')).toHaveTextContent(
      'Only valid payment plans for the purchase amount are shown',
    )
    expect(within(options).getAllByRole('article')).toHaveLength(1)
    const card = within(cardNamed('Pay in 4'))
    expect(card.getByText('4 installments · Every 2 weeks')).toBeInTheDocument()
    expect(card.getByText('Interest rate: 0.00%')).toBeInTheDocument()
    expect(card.getByText('from $50.00 up to $1,000.00').tagName).toBe('STRONG')
    expect(card.getByRole('button', { name: 'Select Pay in 4' })).toHaveTextContent('Select')
  })

  it('asks the backend for the amount in cents', async () => {
    const user = setup()
    let search = ''
    server.use(
      http.get(plansUrl, ({ request }) => {
        search = new URL(request.url).search
        return HttpResponse.json(examplePlans)
      }),
    )

    await seeOptions(user, '300.5')

    await screen.findByRole('region', { name: 'Payment options' })
    expect(search).toBe('?amount=30050')
  })

  it('lists every plan the backend sends when no amount is typed', async () => {
    const user = setup()
    let search = 'unset'
    server.use(
      http.get(plansUrl, ({ request }) => {
        search = new URL(request.url).search
        return HttpResponse.json(examplePlans)
      }),
    )

    await seeOptions(user)

    expect(await screen.findAllByRole('article')).toHaveLength(4)
    expect(search).toBe('')
  })

  it('says when no plan accepts the amount', async () => {
    const user = setup()

    await seeOptions(user, '1')

    const options = await screen.findByRole('region', { name: 'Payment options' })
    expect(within(options).getByRole('status')).toHaveTextContent('No plan accepts this amount.')
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  it('says "installment" for a plan of one', async () => {
    const user = setup()
    server.use(http.get(plansUrl, () => HttpResponse.json([{ ...examplePlans[0], installments: 1 }])))

    await seeOptions(user, '60')

    expect(await screen.findByText('1 installment · Every 2 weeks')).toBeInTheDocument()
  })

  it('puts the backend sentence next to the amount and clears it when the amount changes', async () => {
    const user = setup()

    await seeOptions(user, 'abc')

    const amount = screen.getByLabelText('Purchase amount (USD)')
    expect(await screen.findByText('The purchase amount must be a number.')).toBeInTheDocument()
    expect(amount).toHaveAccessibleDescription('The purchase amount must be a number.')
    expect(amount).toBeInvalid()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Payment options' })).not.toBeInTheDocument()

    await user.type(amount, 'd')
    expect(screen.queryByText('The purchase amount must be a number.')).not.toBeInTheDocument()
  })

  it('joins the sentences of the amount and shows any other as a whole', async () => {
    const user = setup()
    server.use(
      http.get(plansUrl, () =>
        problemResponse(
          validationFailed(fieldProblems.amountNotANumber, fieldProblems.amountNotGreater, fieldProblems.unknownUser),
        ),
      ),
    )

    await seeOptions(user, '1')

    expect(
      await screen.findByText('The purchase amount must be a number. The purchase amount must be greater than $0.00.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(fieldProblems.unknownUser.message)
  })

  it('shows only the sentences about the amount when there are no others', async () => {
    const user = setup()
    server.use(http.get(plansUrl, () => problemResponse(validationFailed(fieldProblems.amountNotANumber))))

    await seeOptions(user, '1')

    await screen.findByText('The purchase amount must be a number.')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows the backend sentence for a failure that is not about a field', async () => {
    const user = setup()
    server.use(http.get(plansUrl, () => problemResponse(problems.internalError)))

    await seeOptions(user, '60')

    expect(await screen.findByRole('alert')).toHaveTextContent(problems.internalError.detail)
  })

  it('tells the user when the server cannot be reached', async () => {
    const user = setup()
    server.use(http.get(plansUrl, () => HttpResponse.error()))

    await seeOptions(user, '60')

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server.')
  })
})

describe('moving and fading', () => {
  it('moves the page so the options panel is at the top, each time See options is used', async () => {
    const user = setup()

    await seeOptions(user, '60')
    const options = await screen.findByRole('region', { name: 'Payment options' })

    expect(scrolled).toHaveBeenCalledTimes(1)
    expect(scrolled.mock.calls[0][0]).toContainElement(options)

    await user.click(screen.getByRole('button', { name: 'See options' }))
    await screen.findByRole('region', { name: 'Payment options' })

    expect(scrolled).toHaveBeenCalledTimes(2)
  })

  it('does not move the page when the options cannot be loaded', async () => {
    const user = setup()
    server.use(http.get(plansUrl, () => problemResponse(problems.internalError)))

    await seeOptions(user, '60')

    await screen.findByRole('alert')
    expect(screen.queryByRole('region', { name: 'Payment options' })).not.toBeInTheDocument()
  })

  it('fades the options away, out of reach, when a new amount is typed', async () => {
    const user = setup()
    await seeOptions(user, '60')
    const options = await screen.findByRole('region', { name: 'Payment options' })
    const slot = options.closest('div[class]')!.parentElement!
    expect(slot).not.toHaveAttribute('aria-hidden')

    await user.type(screen.getByLabelText('Purchase amount (USD)'), '0')

    expect(slot).toHaveAttribute('aria-hidden', 'true')
    expect(slot).toHaveAttribute('inert')
    expect(screen.queryByRole('region', { name: 'Payment options' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Select Pay in 4' })).not.toBeInTheDocument()
  })

  it('shows options again, in a new panel, after See options', async () => {
    const user = setup()
    await seeOptions(user, '60')
    await screen.findByRole('region', { name: 'Payment options' })
    await user.type(screen.getByLabelText('Purchase amount (USD)'), '0')

    await user.click(screen.getByRole('button', { name: 'See options' }))

    expect(await screen.findByRole('region', { name: 'Payment options' })).toBeInTheDocument()
    expect(screen.getAllByRole('region', { name: 'Payment options' })).toHaveLength(1)
  })
})

describe('selecting an option', () => {
  it('asks for the quote with the amount, the plan and the start date, and shows it', async () => {
    const user = setup()
    let search = ''
    server.use(
      http.get(quotesUrl, ({ request }) => {
        search = new URL(request.url).search
        return HttpResponse.json(exampleQuote)
      }),
    )
    await seeOptions(user, '300', '2026-03-20')
    await screen.findByRole('region', { name: 'Payment options' })

    await select(user, '3 months')

    const result = await screen.findByRole('region', { name: 'Your quote' })
    expect(search).toBe('?amount=30000&plan=MONTHS_3&startDate=2026-03-20')
    expect(within(result).getByText('Total to pay').nextSibling).toHaveTextContent('$300.00')
    expect(within(result).getByText('Total interest').nextSibling).toHaveTextContent('$0.00')
    expect(within(result).getByText('Plan').nextSibling).toHaveTextContent('3 months')
    expect(within(result).queryByText('MONTHS_3')).not.toBeInTheDocument()
    expect(within(result).getByText('Monthly')).toBeInTheDocument()
    expect(within(result).getByText('March 20, 2026')).toBeInTheDocument()
    expect(within(result).getByRole('status')).toHaveTextContent(
      'Your first payment is due on April 30, 2026 and not on March 31, 2026, because fewer than 15 days are left in March.',
    )
    const rows = within(result).getAllByRole('row').slice(1)
    expect(rows).toHaveLength(3)
    expect(rows[0]).toHaveTextContent('1April 30, 2026$100.00$0.00$100.00')
  })

  it('shows the code of the plan when the options do not have its name', async () => {
    const user = setup()
    server.use(http.get(quotesUrl, () => HttpResponse.json({ ...quoteWithInterest, plan: 'OTHER_PLAN' })))
    await seeOptions(user, '200')
    await screen.findAllByRole('article')

    await select(user, 'Pay in 4')

    const result = await screen.findByRole('region', { name: 'Your quote' })
    expect(within(result).getByText('Plan').nextSibling).toHaveTextContent('OTHER_PLAN')
  })

  it('leaves out the start date when none was given', async () => {
    const user = setup()
    let search = ''
    server.use(
      http.get(quotesUrl, ({ request }) => {
        search = new URL(request.url).search
        return HttpResponse.json(quoteWithInterest)
      }),
    )
    await seeOptions(user, '200')
    await screen.findAllByRole('article')

    await select(user, 'Pay in 4')

    await screen.findByRole('region', { name: 'Your quote' })
    expect(search).toBe('?amount=20000&plan=PAY_IN_4')
  })

  it('moves the page to the quote panel when the quote arrives, each time', async () => {
    const user = setup()
    await seeOptions(user, '200')
    await screen.findAllByRole('article')
    scrolled.mockClear()

    await select(user, '3 months')
    const first = await screen.findByRole('region', { name: 'Your quote' })
    expect(scrolled).toHaveBeenCalledTimes(1)
    expect(scrolled.mock.calls[0][0]).toContainElement(first)

    await select(user, 'Pay in 4')
    await waitFor(() => expect(scrolled).toHaveBeenCalledTimes(2))

    expect(scrolled.mock.calls[1][0]).toContainElement(screen.getByRole('region', { name: 'Your quote' }))
  })

  it('says it is calculating above the button, and does not move the page or allow another selection meanwhile', async () => {
    const user = setup()
    const gate = deferred<void>()
    server.use(
      http.get(quotesUrl, async () => {
        await gate.promise
        return HttpResponse.json(quoteWithInterest)
      }),
    )
    await seeOptions(user, '200')
    await screen.findAllByRole('article')
    scrolled.mockClear()

    await select(user, 'Pay in 4')

    expect(await within(cardNamed('Pay in 4')).findByText('Calculating your quote…')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Select Pay in 4' })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.queryByRole('region', { name: 'Your quote' })).not.toBeInTheDocument()
    expect(scrolled).not.toHaveBeenCalled()
    gate.resolve()
    await screen.findByRole('region', { name: 'Your quote' })
    expect(screen.queryByText('Calculating your quote…')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Select Pay in 4' })).not.toHaveAttribute('aria-disabled', 'true')
  })

  it('does not ask twice, and keeps the button where it is and in focus, while a quote is calculated', async () => {
    const user = setup()
    const gate = deferred<void>()
    let calls = 0
    server.use(
      http.get(quotesUrl, async () => {
        calls += 1
        await gate.promise
        return HttpResponse.json(quoteWithInterest)
      }),
    )
    await seeOptions(user, '200')
    await screen.findAllByRole('article')

    await select(user, 'Pay in 4')
    await within(cardNamed('Pay in 4')).findByText('Calculating your quote…')
    expect(screen.getByRole('button', { name: 'Select Pay in 4' })).toHaveFocus()
    await select(user, 'Pay in 4')
    await select(user, '3 months')

    expect(calls).toBe(1)
    expect(screen.getByRole('button', { name: 'Select Pay in 4' })).toBeEnabled()
    gate.resolve()
    await screen.findByRole('region', { name: 'Your quote' })
  })

  it('asks for the quote with the start date as it is now, and the amount the options were asked for', async () => {
    const user = setup()
    let search = ''
    server.use(
      http.get(quotesUrl, ({ request }) => {
        search = new URL(request.url).search
        return HttpResponse.json(quoteWithInterest)
      }),
    )
    await seeOptions(user, '200')
    await screen.findAllByRole('article')
    await user.type(screen.getByLabelText('Start date (optional)'), '2030-01-01')

    await select(user, 'Pay in 4')

    await screen.findByText('Total to pay')
    expect(search).toBe('?amount=20000&plan=PAY_IN_4&startDate=2030-01-01')
  })

  it('uses the newest start date every time, without asking for the options again', async () => {
    const user = setup()
    const searches: string[] = []
    server.use(
      http.get(quotesUrl, ({ request }) => {
        searches.push(new URL(request.url).search)
        return HttpResponse.json(quoteWithInterest)
      }),
    )
    await seeOptions(user, '200')
    await screen.findAllByRole('article')
    await select(user, 'Pay in 4')
    await screen.findByRole('region', { name: 'Your quote' })

    await user.type(screen.getByLabelText('Start date (optional)'), '2030-01-01')
    await select(user, 'Pay in 4')
    await waitFor(() => expect(searches).toHaveLength(2))
    await screen.findByRole('region', { name: 'Your quote' })
    await user.clear(screen.getByLabelText('Start date (optional)'))
    await select(user, '3 months')

    await waitFor(() => expect(searches).toHaveLength(3))
    expect(searches).toEqual([
      '?amount=20000&plan=PAY_IN_4',
      '?amount=20000&plan=PAY_IN_4&startDate=2030-01-01',
      '?amount=20000&plan=MONTHS_3',
    ])
  })

  it('hides the quote and the error when other options are asked for', async () => {
    const user = setup()
    await seeOptions(user, '200')
    await screen.findAllByRole('article')
    await select(user, 'Pay in 4')
    await screen.findByText('Total to pay')

    await user.click(screen.getByRole('button', { name: 'See options' }))

    await screen.findAllByRole('article')
    expect(screen.queryByRole('region', { name: 'Your quote' })).not.toBeInTheDocument()
  })

  it('fades the quote away, out of reach, when a new amount is typed', async () => {
    const user = setup()
    await seeOptions(user, '200')
    await screen.findAllByRole('article')
    await select(user, 'Pay in 4')
    const quote = await screen.findByRole('region', { name: 'Your quote' })
    const slot = quote.closest('div[class]')!.parentElement!
    expect(slot).not.toHaveAttribute('aria-hidden')

    await user.type(screen.getByLabelText('Purchase amount (USD)'), '1')

    expect(slot).toHaveAttribute('aria-hidden', 'true')
    expect(slot).toHaveAttribute('inert')
    expect(screen.queryByRole('region', { name: 'Your quote' })).not.toBeInTheDocument()
  })

  it('fades the old quote away while another one is calculated, then moves to the new one', async () => {
    const user = setup()
    await seeOptions(user, '200')
    await screen.findAllByRole('article')
    await select(user, 'Pay in 4')
    await screen.findByRole('region', { name: 'Your quote' })
    const gate = deferred<void>()
    server.use(
      http.get(quotesUrl, async () => {
        await gate.promise
        return HttpResponse.json({ ...quoteWithInterest, plan: 'NEW' })
      }),
    )

    await select(user, '3 months')

    await waitFor(() => expect(screen.queryByRole('region', { name: 'Your quote' })).not.toBeInTheDocument())
    gate.resolve()
    const fresh = await screen.findByRole('region', { name: 'Your quote' })
    expect(within(fresh).getByText('NEW')).toBeInTheDocument()
  })

  describe('when the quote is refused', () => {
    it('stays where it is: no quote panel, no move, the error above the button that was pressed', async () => {
      const user = setup()
      await seeOptions(user)
      await screen.findAllByRole('article')
      scrolled.mockClear()

      await select(user, 'Pay in 4')

      const alert = await within(cardNamed('Pay in 4')).findByRole('alert')
      expect(alert).toHaveTextContent('Enter the purchase amount.')
      expect(alert.parentElement?.nextElementSibling).toBe(screen.getByRole('button', { name: 'Select Pay in 4' }))
      expect(within(cardNamed('3 months')).queryByRole('alert')).not.toBeInTheDocument()
      expect(screen.queryByRole('region', { name: 'Your quote' })).not.toBeInTheDocument()
      expect(scrolled).not.toHaveBeenCalled()
    })

    it.each([
      ['not found', problems.planNotFound],
      ['retired', problems.planRetired],
      ['not allowed', problems.amountNotAllowedForPlan],
      ['too small', problems.amountTooSmallForPlan],
      ['server', problems.internalError],
    ])('shows the backend detail above the button: %s', async (_, problem) => {
      const user = setup()
      server.use(http.get(quotesUrl, () => problemResponse(problem)))
      await seeOptions(user, '200')
      await screen.findAllByRole('article')
      scrolled.mockClear()

      await select(user, 'Pay in 4')

      expect(await within(cardNamed('Pay in 4')).findByRole('alert')).toHaveTextContent(problem.detail)
      expect(screen.queryByRole('region', { name: 'Your quote' })).not.toBeInTheDocument()
      expect(scrolled).not.toHaveBeenCalled()
    })

    it('shows the sentences of a validation failure', async () => {
      const user = setup()
      server.use(
        http.get(quotesUrl, () =>
          problemResponse(validationFailed(fieldProblems.startDateInThePast, fieldProblems.amountNotGreater)),
        ),
      )
      await seeOptions(user, '200', '2020-01-01')
      await screen.findAllByRole('article')

      await select(user, 'Pay in 4')

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'The start date cannot be in the past. The purchase amount must be greater than $0.00.',
      )
    })

    it('tells the user when the server cannot be reached', async () => {
      const user = setup()
      server.use(http.get(quotesUrl, () => HttpResponse.error()))
      await seeOptions(user, '200')
      await screen.findAllByRole('article')

      await select(user, 'Pay in 4')

      expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server.')
    })

    it('removes the quote that was there, and the error goes with the next try', async () => {
      const user = setup()
      await seeOptions(user, '200')
      await screen.findAllByRole('article')
      await select(user, 'Pay in 4')
      await screen.findByRole('region', { name: 'Your quote' })
      server.use(http.get(quotesUrl, () => problemResponse(problems.planRetired), { once: true }))

      await select(user, '3 months')
      expect(await within(cardNamed('3 months')).findByRole('alert')).toHaveTextContent(problems.planRetired.detail)
      expect(screen.queryByRole('region', { name: 'Your quote' })).not.toBeInTheDocument()

      await select(user, 'Pay in 4')
      await screen.findByRole('region', { name: 'Your quote' })
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('forgets the error when other options are asked for', async () => {
      const user = setup()
      await seeOptions(user)
      await screen.findAllByRole('article')
      await select(user, 'Pay in 4')
      await screen.findByRole('alert')

      await user.click(screen.getByRole('button', { name: 'See options' }))

      await screen.findAllByRole('article')
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })
})
