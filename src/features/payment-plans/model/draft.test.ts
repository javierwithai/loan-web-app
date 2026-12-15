import { describe, expect, it } from 'vitest'
import { EMPTY_FORM, toRequest, type FormValues } from './draft'

const typed: FormValues = {
  code: 'PAY_IN_4',
  name: 'Pay in 4',
  installments: '4',
  frequency: 'MONTHLY',
  aprBasisPoints: '12.5',
  minAmount: '50',
  maxAmount: '1,000.50',
}

describe('toRequest', () => {
  it('converts what was typed to the units of the API', () => {
    expect(toRequest({ ...typed, maxAmount: '1000.50' })).toEqual({
      code: 'PAY_IN_4',
      name: 'Pay in 4',
      frequency: 'MONTHLY',
      installments: 4,
      aprBasisPoints: 1250,
      minAmount: 5000,
      maxAmount: 100050,
    })
  })

  it('leaves out the numbers nobody typed and sends the text as it is', () => {
    expect(toRequest(EMPTY_FORM)).toEqual({
      code: '',
      name: '',
      frequency: 'BIWEEKLY',
      installments: undefined,
      aprBasisPoints: undefined,
      minAmount: undefined,
      maxAmount: undefined,
    })
    expect(toRequest({ ...EMPTY_FORM, name: '   ' }).name).toBe('   ')
  })

  it.each<[keyof FormValues, string]>([
    ['installments', 'four'],
    ['installments', '1.5'],
    ['aprBasisPoints', 'abc'],
    ['minAmount', '1,000'],
    ['maxAmount', '1.234'],
  ])('sends %s = %j as typed, because it cannot be converted', (field, text) => {
    expect(toRequest({ ...typed, [field]: text })).toHaveProperty(field, text)
  })

  // Business rules are not the frontend's to judge: whatever converts is sent.
  it.each<[keyof FormValues, string]>([
    ['code', 'pay in 4'],
    ['installments', '0'],
    ['installments', '61'],
    ['aprBasisPoints', '99'],
    ['aprBasisPoints', '-1'],
    ['minAmount', '0'],
    ['maxAmount', '10'],
  ])('sends %s = %j without judging it', (field, text) => {
    expect(toRequest({ ...typed, [field]: text })[field as keyof ReturnType<typeof toRequest>]).toBeDefined()
  })
})
