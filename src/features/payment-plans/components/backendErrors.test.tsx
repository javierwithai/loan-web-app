import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { examplePlans } from '../../../mocks/fixtures/paymentPlans'
import {
  codeAlreadyExists,
  fieldProblems,
  problems,
  validationFailed,
  type FieldProblem,
  type Problem,
} from '../../../mocks/fixtures/problems'
import { problemResponse, resetPlans } from '../../../mocks/handlers/paymentPlans'
import { server } from '../../../mocks/server'
import { PaymentPlansPage } from './PaymentPlansPage'

// The app shows the backend's sentences as they are. These tests use the backend's real answers
// (src/mocks/fixtures/problems.ts) in every place where the app can show an error.

const url = 'https://api.example.test/loan-app/v1/payment-plans'

type User = ReturnType<typeof userEvent.setup>

const answer = (problem: Problem) => () => problemResponse(problem)

const fieldLabels = {
  code: /^Code/,
  name: 'Name shown to customers',
  installments: 'Installments',
  frequency: 'Frequency',
  aprBasisPoints: 'APR (%)',
  minAmount: 'Minimum purchase (USD)',
  maxAmount: 'Maximum purchase (USD)',
} as const

const openForm = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'New plan' }))

async function fillForm(user: User, code = 'PAY_IN_2') {
  await openForm(user)
  await user.type(screen.getByLabelText(fieldLabels.code), code)
  await user.type(screen.getByLabelText(fieldLabels.name), 'Pay in 2')
  await user.type(screen.getByLabelText(fieldLabels.installments), '2')
  await user.type(screen.getByLabelText(fieldLabels.aprBasisPoints), '12.5')
  await user.type(screen.getByLabelText(fieldLabels.minAmount), '20')
  await user.type(screen.getByLabelText(fieldLabels.maxAmount), '300')
}

const submit = (user: User) => user.click(screen.getByRole('button', { name: 'Create plan' }))

async function setup() {
  const user = userEvent.setup()
  render(<PaymentPlansPage />)
  await screen.findByRole('table')
  return user
}

const listedCodes = () => screen.queryAllByRole('rowheader').map((cell) => cell.textContent)

describe('errors when loading the plans', () => {
  it.each([
    ['an unknown user', problems.unknownUser, fieldProblems.unknownUser.message],
    ['a user who is not an operator', problems.forbidden, problems.forbidden.detail],
    ['a server error', problems.internalError, problems.internalError.detail],
  ])('shows the backend sentence for %s', async (_, problem, sentence) => {
    server.use(http.get(url, answer(problem)))
    render(<PaymentPlansPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent(sentence)
  })

  it('does not show technical details', async () => {
    server.use(http.get(url, answer(problems.unknownUser)))
    render(<PaymentPlansPage />)

    const alert = await screen.findByRole('alert')

    expect(alert).not.toHaveTextContent('Requesting-User-Id')
    expect(alert).not.toHaveTextContent('Please correct')
  })

  it('shows a gateway page that is not an API answer', async () => {
    server.use(http.get(url, () => new HttpResponse('<html></html>', { status: 401 })))
    render(<PaymentPlansPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('The request failed (HTTP 401).')
  })

  it('shows a network failure', async () => {
    server.use(http.get(url, () => HttpResponse.error()))
    render(<PaymentPlansPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server')
  })

  it('shows the error when asking for retired plans, and then recovers', async () => {
    const user = await setup()
    server.use(http.get(url, answer(problems.forbidden), { once: true }))

    await user.click(screen.getByLabelText('Show retired plans'))
    expect(await screen.findByRole('alert')).toHaveTextContent(problems.forbidden.detail)

    await user.click(screen.getByLabelText('Show retired plans'))
    expect(await screen.findByRole('table')).toBeInTheDocument()
  })
})

describe('errors in the amount filter', () => {
  it.each([
    ['not greater than', fieldProblems.amountNotGreater, '0'],
    ['not a number', fieldProblems.amountNotANumber, '5'],
  ])('shows the sentence for an amount that is %s', async (_, problem, typed) => {
    const user = await setup()
    server.use(http.get(url, answer(validationFailed(problem))))

    await user.type(screen.getByLabelText('Show plans that accept (USD)'), `${typed}{Enter}`)

    expect(await screen.findByRole('alert')).toHaveTextContent(problem.message)
  })

  it('shows the sentence for text that is not a number', async () => {
    const user = await setup()

    await user.type(screen.getByLabelText('Show plans that accept (USD)'), 'abc{Enter}')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      fieldProblems.amountNotANumber.message,
    )
  })
})

describe('errors when creating a plan', () => {
  const everyKind: FieldProblem[] = [
    fieldProblems.codeFormat,
    fieldProblems.codeTooLong,
    fieldProblems.nameBlank,
    fieldProblems.nameTooLong,
    fieldProblems.installmentsRequired,
    fieldProblems.installmentsOutOfRange,
    fieldProblems.installmentsInvalid,
    fieldProblems.frequencyInvalid,
    fieldProblems.aprOutOfRange,
    fieldProblems.minAmountNotGreater,
    fieldProblems.maxAmountNotGreater,
  ]

  it.each(everyKind.map((problem) => [problem.field, problem.code, problem] as const))(
    'puts the sentence for %s (%s) next to its field',
    async (field, _, problem) => {
      server.use(http.post(url, answer(validationFailed(problem))))
      const user = await setup()
      await fillForm(user)

      await submit(user)

      const control = screen.getByLabelText(fieldLabels[field as keyof typeof fieldLabels])
      expect(await screen.findByText(problem.message)).toBeInTheDocument()
      expect(control).toHaveAccessibleDescription(problem.message)
      expect(control).toHaveAttribute('aria-invalid', 'true')
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    },
  )

  it('shows every problem at once, each next to its field, without the summary sentence', async () => {
    server.use(
      http.post(
        url,
        answer(
          validationFailed(
            fieldProblems.codeFormat,
            fieldProblems.nameBlank,
            fieldProblems.installmentsOutOfRange,
            fieldProblems.aprOutOfRange,
            fieldProblems.maxAmountNotGreater,
          ),
        ),
      ),
    )
    const user = await setup()
    await fillForm(user)

    await submit(user)

    for (const { message } of [
      fieldProblems.codeFormat,
      fieldProblems.nameBlank,
      fieldProblems.installmentsOutOfRange,
      fieldProblems.aprOutOfRange,
      fieldProblems.maxAmountNotGreater,
    ]) {
      expect(await screen.findByText(message)).toBeInTheDocument()
    }
    expect(screen.queryByText(/Please correct/)).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('joins two sentences for the same field', async () => {
    server.use(
      http.post(url, answer(validationFailed(fieldProblems.codeFormat, fieldProblems.codeTooLong))),
    )
    const user = await setup()
    await fillForm(user)

    await submit(user)

    expect(screen.getByLabelText(fieldLabels.code)).toHaveAccessibleDescription(
      `${fieldProblems.codeFormat.message} ${fieldProblems.codeTooLong.message}`,
    )
  })

  it('clears the sentence of a field when the user edits it', async () => {
    server.use(http.post(url, answer(validationFailed(fieldProblems.nameBlank))))
    const user = await setup()
    await fillForm(user)
    await submit(user)
    expect(await screen.findByText(fieldProblems.nameBlank.message)).toBeInTheDocument()

    await user.type(screen.getByLabelText(fieldLabels.name), '!')

    expect(screen.queryByText(fieldProblems.nameBlank.message)).not.toBeInTheDocument()
  })

  it('does not depend on the code or the limits, only on the sentence', async () => {
    const odd: FieldProblem = {
      field: 'name',
      code: 'A_RULE_NOBODY_HAS_HEARD_OF',
      params: { limit: 'whatever' },
      message: 'A sentence the app has never seen.',
    }
    server.use(http.post(url, answer(validationFailed(odd))))
    const user = await setup()
    await fillForm(user)

    await submit(user)

    expect(screen.getByLabelText(fieldLabels.name)).toHaveAccessibleDescription(odd.message)
  })

  it.each([
    ['an unknown user', problems.unknownUser, fieldProblems.unknownUser.message],
    [
      'a request that could not be read',
      validationFailed(fieldProblems.unreadableBody),
      fieldProblems.unreadableBody.message,
    ],
    ['a user who is not an operator', problems.forbidden, problems.forbidden.detail],
    ['a server error', problems.internalError, problems.internalError.detail],
  ])('shows the sentence for %s for the whole form and keeps the values', async (_, problem, text) => {
    server.use(http.post(url, answer(problem)))
    const user = await setup()
    await fillForm(user)

    await submit(user)

    const alert = await screen.findByRole('alert')
    expect(screen.getByRole('dialog')).toContainElement(alert)
    expect(alert).toHaveTextContent(text)
    expect(alert).not.toHaveTextContent('Requesting-User-Id')
    expect(alert).not.toHaveTextContent('<body>')
    expect(screen.getByLabelText(fieldLabels.code)).toHaveValue('PAY_IN_2')
  })

  it('shows field sentences and whole-form sentences together', async () => {
    server.use(
      http.post(url, answer(validationFailed(fieldProblems.nameBlank, fieldProblems.unknownUser))),
    )
    const user = await setup()
    await fillForm(user)

    await submit(user)

    expect(await screen.findByRole('alert')).toHaveTextContent(fieldProblems.unknownUser.message)
    expect(screen.getByLabelText(fieldLabels.name)).toHaveAccessibleDescription(
      fieldProblems.nameBlank.message,
    )
  })

  it('shows a code already used on the code field, until it is edited', async () => {
    const user = await setup()
    await fillForm(user, 'PAY_IN_4')
    const code = screen.getByLabelText(fieldLabels.code)

    await submit(user)

    expect(await screen.findByText(codeAlreadyExists('PAY_IN_4').detail)).toBeInTheDocument()
    expect(code).toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    await user.type(code, '_B')
    expect(screen.queryByText(codeAlreadyExists('PAY_IN_4').detail)).not.toBeInTheDocument()
  })

  it('shows a network failure and keeps the values', async () => {
    server.use(http.post(url, () => HttpResponse.error()))
    const user = await setup()
    await fillForm(user)

    await submit(user)

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server')
    expect(screen.getByLabelText(fieldLabels.code)).toHaveValue('PAY_IN_2')
    expect(screen.getByRole('button', { name: 'Create plan' })).toBeEnabled()
  })
})

describe('errors when retiring a plan', () => {
  async function askToRetire() {
    const user = await setup()
    await user.click(screen.getByRole('button', { name: 'Retire PAY_IN_4' }))
    return user
  }

  const confirm = (user: User) => user.click(screen.getByRole('button', { name: 'Yes, retire' }))

  it.each([
    ['an unknown user', problems.unknownUser, fieldProblems.unknownUser.message],
    ['a user who is not an operator', problems.forbidden, problems.forbidden.detail],
    ['a server error', problems.internalError, problems.internalError.detail],
    [
      'a status that is not allowed',
      validationFailed({ field: 'status', code: 'NOT_ALLOWED', message: 'Choose a valid plan status.' }),
      'Choose a valid plan status.',
    ],
  ])('shows the sentence for %s and keeps the list', async (_, problem, text) => {
    const user = await askToRetire()
    server.use(http.patch(`${url}/1`, answer(problem)))

    await confirm(user)

    expect(await screen.findByRole('alert')).toHaveTextContent(text)
    expect(screen.getByRole('button', { name: 'Retire PAY_IN_4' })).toBeInTheDocument()
  })

  it.each([
    ['a plan that is already retired', problems.alreadyRetired],
    ['a plan that does not exist', problems.planNotFound],
  ])('shows the sentence for %s and reloads the list', async (_, problem) => {
    const user = await askToRetire()
    resetPlans(examplePlans.slice(1))
    server.use(http.patch(`${url}/1`, answer(problem)))

    await confirm(user)

    expect(await screen.findByRole('alert')).toHaveTextContent(problem.detail)
    await screen.findByRole('table')
    expect(listedCodes()).not.toContain('PAY_IN_4')
  })

  it('shows a network failure and keeps the list', async () => {
    const user = await askToRetire()
    server.use(http.patch(`${url}/1`, () => HttpResponse.error()))

    await confirm(user)

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server')
    expect(listedCodes()).toContain('PAY_IN_4')
  })
})
