import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { examplePlans } from '../../../mocks/fixtures/paymentPlans'
import { resetPlans } from '../../../mocks/handlers/paymentPlans'
import { server } from '../../../mocks/server'
import { deferred } from '../../../test/deferred'
import { PaymentPlansPage } from './PaymentPlansPage'

const url = 'https://api.example.test/affirm-app/v1/payment-plans'

async function setup() {
  const user = userEvent.setup()
  render(<PaymentPlansPage />)
  await screen.findByRole('table')
  return user
}

const listedCodes = () => screen.queryAllByRole('rowheader').map((cell) => cell.textContent)

const problem = (status: number, code: string, detail: string, errors?: unknown[]) =>
  HttpResponse.json({ status, code, detail, errors }, { status })

async function fillForm(user: ReturnType<typeof userEvent.setup>, code = 'PAY_IN_2') {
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

  it('shows why the plans could not be loaded', async () => {
    server.use(http.get(url, () => problem(403, 'FORBIDDEN', 'Not allowed.')))
    render(<PaymentPlansPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Not allowed.')
    expect(screen.getByText(/Comparison unavailable/)).toBeInTheDocument()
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

  it.each(['abc', '0'])('rejects the filter amount %j', async (text) => {
    const user = await setup()
    const input = screen.getByLabelText('Show plans that accept (USD)')

    await user.type(input, `${text}{Enter}`)

    expect(screen.getByRole('alert')).toHaveTextContent('greater than 0')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(listedCodes()).toHaveLength(4)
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

  it('asks first, and cancelling changes nothing', async () => {
    const user = await askToRetire()
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.getByRole('button', { name: 'Retire PAY_IN_4' })).toHaveFocus()
    expect(listedCodes()).toContain('PAY_IN_4')
  })

  it('retires after confirmation', async () => {
    const user = await askToRetire()

    await confirm(user)

    expect(await screen.findByText('PAY_IN_4 was retired.')).toBeInTheDocument()
    await screen.findByRole('table')
    expect(listedCodes()).not.toContain('PAY_IN_4')
  })

  it.each([
    [409, 'PLAN_ALREADY_RETIRED', 'Payment plan 1 is already retired.'],
    [404, 'PLAN_NOT_FOUND', 'Payment plan 1 does not exist.'],
  ])('reports a %i and reloads the list', async (status, code, detail) => {
    const user = await askToRetire()
    resetPlans(examplePlans.slice(1))
    server.use(http.patch(`${url}/1`, () => problem(status, code, detail)))

    await confirm(user)

    expect(await screen.findByRole('alert')).toHaveTextContent(detail)
    await screen.findByRole('table')
    expect(listedCodes()).not.toContain('PAY_IN_4')
  })

  it('reports other failures and keeps the list', async () => {
    const user = await askToRetire()
    server.use(http.patch(`${url}/1`, () => problem(403, 'FORBIDDEN', 'Not allowed.')))

    await confirm(user)

    expect(await screen.findByRole('alert')).toHaveTextContent('Not allowed.')
    expect(screen.getByRole('button', { name: 'Retire PAY_IN_4' })).toBeInTheDocument()
  })
})

describe('creating a plan', () => {
  it('creates the plan, clears the form and lists it', async () => {
    const user = await setup()
    await fillForm(user)

    await submit(user)

    expect(await screen.findByText('PAY_IN_2 was created.')).toBeInTheDocument()
    expect(await screen.findByRole('row', { name: /PAY_IN_2/ })).toHaveTextContent('12.50%')
    expect(screen.getByLabelText(/^Code/)).toHaveValue('')
  })

  it('shows every problem and sends nothing', async () => {
    const user = await setup()

    await submit(user)

    expect(screen.getByLabelText(/^Code/)).toHaveAccessibleDescription(/capital letters/)
    expect(screen.getByLabelText('Name shown to customers')).toHaveAccessibleDescription(
      'Must not be blank.',
    )
    expect(listedCodes()).toHaveLength(4)
  })

  it('reports a code already used on the code field, until it is edited', async () => {
    const user = await setup()
    await fillForm(user, 'PAY_IN_4')
    const code = screen.getByLabelText(/^Code/)

    await submit(user)

    expect(await screen.findByText(/PAY_IN_4 already exists/)).toBeInTheDocument()
    expect(code).toHaveAttribute('aria-invalid', 'true')
    await user.type(code, '_B')
    expect(screen.queryByText(/already exists/)).not.toBeInTheDocument()
  })

  it('puts the backend field errors next to their fields', async () => {
    server.use(
      http.post(url, () =>
        problem(400, 'VALIDATION_FAILED', 'The request has 1 invalid field.', [
          { field: 'name', code: 'INVALID', message: 'Must not be blank.' },
        ]),
      ),
    )
    const user = await setup()
    await fillForm(user)

    await submit(user)

    expect(await screen.findByText('Must not be blank.')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it.each([
    [
      'errors about something else than a field',
      problem(400, 'VALIDATION_FAILED', 'Invalid request.', [
        { field: 'Requesting-Operator-Id', code: 'REQUIRED', message: 'Header is required.' },
      ]),
      'Invalid request. Requesting-Operator-Id: Header is required.',
    ],
    ['no field errors', problem(403, 'FORBIDDEN', 'Not allowed.'), 'Not allowed.'],
  ])('shows %s for the whole form', async (_, response, text) => {
    server.use(http.post(url, () => response))
    const user = await setup()
    await fillForm(user)

    await submit(user)

    expect(await screen.findByRole('alert')).toHaveTextContent(text)
    expect(screen.getByLabelText(/^Code/)).toHaveValue('PAY_IN_2')
  })

  it('cannot be submitted twice', async () => {
    const answer = deferred<void>()
    server.use(
      http.post(url, async () => {
        await answer.promise
        return problem(403, 'FORBIDDEN', 'Not allowed.')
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

describe('comparing a draft with the active plans', () => {
  const comparison = () => screen.getByRole('region', { name: 'Compared with active plans' })

  it('asks for more data first', async () => {
    await setup()

    expect(comparison()).toHaveTextContent('Fill in the terms or the amounts')
  })

  it('warns about the same terms and overlapping amounts', async () => {
    const user = await setup()

    await user.type(screen.getByLabelText('Installments'), '4')
    await user.type(screen.getByLabelText('APR (%)'), '0')
    await user.type(screen.getByLabelText('Minimum purchase (USD)'), '50')
    await user.type(screen.getByLabelText('Maximum purchase (USD)'), '100')

    expect(comparison()).toHaveTextContent('frequency and APR as: PAY_IN_4.')
    expect(comparison()).toHaveTextContent('sharing part of this range: MONTHS_3, PAY_IN_4.')
    expect(comparison()).toHaveTextContent('already accepted by an active plan')
  })

  it('shows what only the new plan would cover', async () => {
    const user = await setup()

    await user.type(screen.getByLabelText('Installments'), '24')
    await user.type(screen.getByLabelText('APR (%)'), '5')
    await user.type(screen.getByLabelText('Minimum purchase (USD)'), '20000')
    await user.type(screen.getByLabelText('Maximum purchase (USD)'), '30000')

    expect(comparison()).toHaveTextContent('No active plan has these installments')
    expect(comparison()).toHaveTextContent('No active plan accepts any amount in this range.')
    expect(comparison()).toHaveTextContent(
      'only this plan would cover: $20,000.00 – $30,000.00.',
    )
  })
})
