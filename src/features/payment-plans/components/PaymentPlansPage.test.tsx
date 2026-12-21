import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { examplePlans } from '../../../mocks/fixtures/paymentPlans'
import { problems } from '../../../mocks/fixtures/problems'
import { problemResponse, resetPlans } from '../../../mocks/handlers/paymentPlans'
import { server } from '../../../mocks/server'
import { deferred } from '../../../test/deferred'
import { PaymentPlansPage } from './PaymentPlansPage'

const url = 'https://api.example.test/loan-app/v1/payment-plans'

async function setup() {
  const user = userEvent.setup()
  render(<PaymentPlansPage />)
  await screen.findByRole('table')
  return user
}

const listedCodes = () => screen.queryAllByRole('rowheader').map((cell) => cell.textContent)

const openForm = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'New plan' }))

async function fillForm(user: ReturnType<typeof userEvent.setup>, code = 'PAY_IN_2') {
  await openForm(user)
  await user.type(screen.getByLabelText(/^Code/), code)
  await user.type(screen.getByLabelText('Name shown to customers'), 'Pay in 2')
  await user.type(screen.getByLabelText('Installments'), '2')
  await user.selectOptions(screen.getByLabelText('Frequency'), 'MONTHLY')
  await user.type(screen.getByLabelText('APR (%)'), '12.5')
  await user.type(screen.getByLabelText('Minimum purchase (USD)'), '20')
  await user.type(screen.getByLabelText('Maximum purchase (USD)'), '300')
}

const submit = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'Create plan' }))

describe('plan list', () => {
  it('shows the active plans with readable values', async () => {
    await setup()

    expect(listedCodes()).toEqual(['MONTHS_12', 'MONTHS_3', 'MONTHS_6', 'PAY_IN_4'])
    const row = screen.getByRole('row', { name: /PAY_IN_4/ })
    expect(row).toHaveTextContent('Every 2 weeks')
    expect(row).toHaveTextContent('0.00%')
    expect(row).toHaveTextContent('$50.00 – $1,000.00')
    expect(row).toHaveTextContent('2026-12-14')
  })

  it('labels each value with its column, for the stacked layout on narrow screens', async () => {
    await setup()
    const columns = screen.getAllByRole('columnheader').map((header) => header.textContent)
    const [, firstPlan] = screen.getAllByRole('row')

    const labels = within(firstPlan)
      .getAllByRole('cell')
      .map((cell) => cell.dataset.label)

    // The first column is the row's title and the last holds the action.
    expect(labels).toEqual([...columns.slice(1, -1), undefined])
  })

  it('says when there are no plans', async () => {
    resetPlans([])
    render(<PaymentPlansPage />)

    expect(await screen.findByText('There are no plans yet.')).toBeInTheDocument()
  })

  it('includes retired plans on request, without a way to retire them again', async () => {
    resetPlans([{ ...examplePlans[0], status: 'RETIRED' }, examplePlans[1]])
    const user = await setup()
    expect(listedCodes()).toEqual(['MONTHS_3'])

    await user.click(screen.getByLabelText('Show retired plans'))

    const row = await screen.findByRole('row', { name: /PAY_IN_4/ })
    expect(row).toHaveTextContent('Retired')
    expect(within(row).queryByRole('button')).not.toBeInTheDocument()
  })

  it('filters by purchase amount and clears the filter', async () => {
    const user = await setup()
    const input = screen.getByLabelText('Show plans that accept (USD)')

    await user.type(input, '150{Enter}')
    await screen.findByRole('table')
    expect(listedCodes()).toEqual(['MONTHS_3', 'PAY_IN_4'])

    await user.clear(input)
    await user.type(input, '49.99{Enter}')
    expect(await screen.findByText('No plan accepts this amount.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear' }))
    await screen.findByRole('table')
    expect(listedCodes()).toHaveLength(4)
    expect(input).toHaveValue('')
  })

  it.each([
    ['abc', 'abc'],
    ['1.234', '1.234'],
    ['1,000', '1,000'],
    ['150', '15000'],
    [' 49.99 ', '4999'],
  ])('sends the amount %j as %j', async (typed, sent) => {
    const user = await setup()
    const requests: string[] = []
    server.events.on('request:start', ({ request }) => {
      requests.push(new URL(request.url).searchParams.get('amount') ?? '')
    })

    await user.type(screen.getByLabelText('Show plans that accept (USD)'), `${typed}{Enter}`)

    await vi.waitFor(() => expect(requests).toContain(sent))
  })

  it('applies an empty filter as no filter', async () => {
    const user = await setup()

    await user.click(screen.getByRole('button', { name: 'Apply' }))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(listedCodes()).toHaveLength(4)
  })
})

describe('retiring a plan', () => {
  async function askToRetire() {
    const user = await setup()
    await user.click(screen.getByRole('button', { name: 'Retire PAY_IN_4' }))
    return user
  }

  const confirm = (user: ReturnType<typeof userEvent.setup>) =>
    user.click(screen.getByRole('button', { name: 'Yes, retire' }))

  // Focus in the popup and back is the browser's own; the end-to-end tests check it.
  it('asks first in a popup, and cancelling changes nothing', async () => {
    const user = await askToRetire()
    const popup = screen.getByRole('dialog', { name: 'Retire PAY_IN_4?' })
    expect(popup).toHaveTextContent('This cannot be undone.')
    expect(within(popup).queryByRole('button', { name: 'Close' })).not.toBeInTheDocument()

    await user.click(within(popup).getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(listedCodes()).toContain('PAY_IN_4')
  })

  it('leaves the question about another plan open when an earlier retirement ends', async () => {
    let answer = () => {}
    const held = new Promise<void>((resolve) => {
      answer = resolve
    })
    // Nothing is returned, so the usual handler answers once released.
    server.use(http.patch('*/v1/payment-plans/1', () => held))
    const user = await askToRetire()
    await confirm(user)
    // What Escape does.
    act(() => screen.getByRole<HTMLDialogElement>('dialog').close())
    await user.click(screen.getByRole('button', { name: 'Retire MONTHS_3' }))

    answer()

    expect(await screen.findByText('PAY_IN_4 was retired.')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Retire MONTHS_3?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Yes, retire' })).toBeEnabled()
  })

  it('takes no second answer while the plan is being retired', async () => {
    server.use(http.patch('*/v1/payment-plans/1', () => new Promise<never>(() => {})))
    const user = await askToRetire()

    await confirm(user)

    expect(screen.getByRole('button', { name: 'Yes, retire' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
  })

  it('retires after confirmation', async () => {
    const user = await askToRetire()

    await confirm(user)

    expect(await screen.findByText('PAY_IN_4 was retired.')).toBeInTheDocument()
    await screen.findByRole('table')
    expect(listedCodes()).not.toContain('PAY_IN_4')
  })

})

describe('creating a plan', () => {
  it('creates the plan, closes the popup, clears the form and lists it', async () => {
    const user = await setup()
    await fillForm(user)

    await submit(user)

    expect(await screen.findByText('PAY_IN_2 was created.')).toBeInTheDocument()
    expect(await screen.findByRole('row', { name: /PAY_IN_2/ })).toHaveTextContent('12.50%')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByLabelText(/^Code/)).toHaveValue('')
  })

  it('shows only the table until "New plan" is used', async () => {
    const user = await setup()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Create plan' })).not.toBeInTheDocument()

    await openForm(user)

    expect(screen.getByRole('dialog', { name: 'New plan' })).toBeInTheDocument()
  })

  it('keeps what was typed when the popup is closed and opened again', async () => {
    const user = await setup()
    await fillForm(user)

    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await openForm(user)

    expect(screen.getByLabelText(/^Code/)).toHaveValue('PAY_IN_2')
  })

  it('sends the form as it is, even empty, and shows what the backend says', async () => {
    const user = await setup()
    await openForm(user)

    await submit(user)

    expect(await screen.findByText('Enter the plan name.')).toBeInTheDocument()
    expect(screen.getByLabelText(/^Code/)).toHaveAccessibleDescription('Enter the plan code.')
    expect(screen.getByLabelText('Installments')).toHaveAccessibleDescription(
      'Enter the number of installments.',
    )
    expect(listedCodes()).toHaveLength(4)
  })

  it('sends what was typed when it cannot be converted', async () => {
    const user = await setup()
    await fillForm(user)
    const sent: unknown[] = []
    server.events.on('request:start', async ({ request }) => {
      if (request.method === 'POST') {
        sent.push(await request.clone().json())
      }
    })
    await user.clear(screen.getByLabelText('Installments'))
    await user.type(screen.getByLabelText('Installments'), 'four')

    await submit(user)

    expect(await screen.findByText('Choose a valid number of installments.')).toBeInTheDocument()
    expect(sent).toEqual([expect.objectContaining({ installments: 'four' })])
  })

  it('cannot be submitted twice', async () => {
    const answer = deferred<void>()
    server.use(
      http.post(url, async () => {
        await answer.promise
        return problemResponse(problems.forbidden)
      }),
    )
    const user = await setup()
    await fillForm(user)

    await submit(user)

    expect(screen.getByRole('button', { name: 'Creating…' })).toBeDisabled()
    answer.resolve()
    expect(await screen.findByRole('button', { name: 'Create plan' })).toBeEnabled()
  })
})
