import { describe, expect, it } from 'vitest'
import { EMPTY_FORM, readDraft, type FormValues } from './draft'

const valid: FormValues = {
  code: 'PAY_IN_4',
  name: 'Pay in 4',
  installments: '4',
  frequency: 'BIWEEKLY',
  aprBasisPoints: '0',
  minAmount: '50',
  maxAmount: '1000',
}

describe('readDraft', () => {
  it('converts a valid form to the API values', () => {
    expect(readDraft(valid)).toEqual({
      errors: {},
      plan: {
        code: 'PAY_IN_4',
        name: 'Pay in 4',
        installments: 4,
        frequency: 'BIWEEKLY',
        aprBasisPoints: 0,
        minAmount: 5000,
        maxAmount: 100000,
      },
    })
  })

  it('reports every problem at once', () => {
    expect(Object.keys(readDraft(EMPTY_FORM).errors)).toEqual([
      'code',
      'name',
      'installments',
      'aprBasisPoints',
      'minAmount',
      'maxAmount',
    ])
  })

  it.each<[keyof FormValues, string, string]>([
    ['code', '', 'Required.'],
    ['name', '   ', 'Required.'],
    ['installments', '', 'Required.'],
    ['installments', '1.5', 'Enter a whole number.'],
    ['aprBasisPoints', 'abc', 'Enter a number with up to 2 decimals.'],
    ['minAmount', '1,000', 'Enter a number with up to 2 decimals.'],
    ['maxAmount', '1.234', 'Enter a number with up to 2 decimals.'],
  ])('cannot read %s = %j', (field, value, message) => {
    const { errors, plan } = readDraft({ ...valid, [field]: value })

    expect(errors).toEqual({ [field]: message })
    expect(plan).not.toHaveProperty(field)
  })

  // Business rules belong to the backend: whatever can be converted is sent.
  it.each<[keyof FormValues, string]>([
    ['code', 'pay in 4'],
    ['name', 'a'.repeat(101)],
    ['installments', '0'],
    ['installments', '61'],
    ['aprBasisPoints', '99'],
    ['aprBasisPoints', '-1'],
    ['minAmount', '0'],
    ['maxAmount', '10'],
  ])('leaves %s = %j for the backend to judge', (field, value) => {
    const { errors, plan } = readDraft({ ...valid, [field]: value })

    expect(errors).toEqual({})
    expect(plan).toHaveProperty(field)
  })
})
