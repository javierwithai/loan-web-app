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

  it.each<[keyof FormValues, string]>([
    ['code', 'pay in 4'],
    ['code', '4_PAY'],
    ['code', 'A'.repeat(41)],
    ['name', '   '],
    ['name', 'a'.repeat(101)],
    ['installments', '0'],
    ['installments', '61'],
    ['installments', '1.5'],
    ['aprBasisPoints', '36.01'],
    ['aprBasisPoints', '-1'],
    ['minAmount', '0'],
    ['maxAmount', '0'],
    ['maxAmount', '50'],
  ])('rejects %s = %j', (field, value) => {
    const { errors, plan } = readDraft({ ...valid, [field]: value })

    expect(Object.keys(errors)).toEqual([field])
    expect(plan).not.toHaveProperty(field)
  })

  it.each<[keyof FormValues, string]>([
    ['code', 'A'.repeat(40)],
    ['name', 'a'.repeat(100)],
    ['installments', '60'],
    ['aprBasisPoints', '36'],
  ])('accepts the limit of %s', (field, value) => {
    expect(readDraft({ ...valid, [field]: value }).errors).toEqual({})
  })
})
