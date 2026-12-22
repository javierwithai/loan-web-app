import { beforeEach, describe, expect, it } from 'vitest'
import { exampleUser } from '../../../mocks/fixtures/customer'
import { problems } from '../../../mocks/fixtures/problems'
import { server } from '../../../mocks/server'
import { createLoan, getCreditDecision, getCustomer, listLoans, registerUser } from './customer'

const loan = { merchantId: 1, amount: '30000', plan: 'MONTHS_3' }
const newUser = {
  id: 1000,
  firstName: exampleUser.firstName,
  lastName: exampleUser.lastName,
  age: '29',
  email: exampleUser.email,
}

describe('customer requests', () => {
  beforeEach(async () => {
    await registerUser(newUser)
  })

  it('registers a user, as the operator, and the backend gives the rest', async () => {
    const requests: { path: string; requester: string | null }[] = []
    server.events.on('request:start', ({ request }) => {
      requests.push({ path: new URL(request.url).pathname, requester: request.headers.get('Requesting-User-Id') })
    })

    const { id: _given, ...withoutId } = newUser
    await expect(registerUser({ ...withoutId, email: 'two@example.com' })).resolves.toMatchObject({
      id: 1001,
      creditLimit: 150000,
    })

    expect(requests).toEqual([{ path: '/loan-app/v1/users', requester: '1' }])
  })

  it('is refused like the real backend refuses it', async () => {
    await expect(registerUser({})).rejects.toMatchObject({ code: 'VALIDATION_FAILED' })
    await expect(registerUser({ ...newUser, id: 'abc' as unknown as number })).rejects.toMatchObject({ code: 'VALIDATION_FAILED' })
    await expect(registerUser(newUser)).rejects.toMatchObject({ code: problems.userAlreadyRegistered.code })
    await expect(registerUser({ ...newUser, id: 3, email: newUser.email.toUpperCase() })).rejects.toMatchObject({
      code: problems.emailAlreadyRegistered.code,
    })
  })

  it('reads a customer and their loans, as that customer', async () => {
    const requesters: (string | null)[] = []
    server.events.on('request:start', ({ request }) => {
      requesters.push(request.headers.get('Requesting-User-Id'))
    })

    await expect(getCustomer(1000)).resolves.toMatchObject({ id: 1000 })
    await expect(listLoans('1000')).resolves.toHaveLength(2)

    expect(requesters).toEqual(['1000', '1000'])
  })

  it('does not know a customer who was not registered', async () => {
    await expect(getCustomer(5)).rejects.toMatchObject({ code: problems.userNotFound.code })
    await expect(getCreditDecision(5, 100)).rejects.toMatchObject({ code: problems.userNotFound.code })
    await expect(createLoan(5, loan, 'a')).rejects.toMatchObject({ code: problems.userNotFound.code })
  })

  it('leaves an empty amount out of the decision', async () => {
    const urls: string[] = []
    server.events.on('request:start', ({ request }) => {
      urls.push(new URL(request.url).search)
    })

    await expect(getCreditDecision(1000, undefined)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' })
    await getCreditDecision(1000, '10')

    expect(urls).toEqual(['', '?amount=10'])
  })

  it('takes a loan once for each key', async () => {
    await expect(createLoan(1000, loan, 'a')).resolves.toMatchObject({ id: 3, userId: 1000, amount: 30000 })

    await expect(createLoan(1000, loan, 'a')).rejects.toMatchObject({ code: problems.operationAlreadyPerformed.code })
  })

  it('is refused like the real backend refuses it', async () => {
    await expect(createLoan(1000, { ...loan, amount: 'abc' }, 'a')).rejects.toMatchObject({ code: 'VALIDATION_FAILED' })
    await expect(createLoan(1000, { ...loan, plan: 'NONE' }, 'a')).rejects.toMatchObject({ code: 'PLAN_NOT_FOUND' })
  })
})
