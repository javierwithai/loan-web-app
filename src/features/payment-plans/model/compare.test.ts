import { describe, expect, it } from 'vitest'
import { examplePlans } from '../../../mocks/fixtures/paymentPlans'
import { comparePlan } from './compare'

const range = (minAmount: number, maxAmount: number) =>
  comparePlan({ minAmount, maxAmount }, examplePlans).amounts

const codes = (plans: { code: string }[] = []) => plans.map((plan) => plan.code)

describe('comparePlan', () => {
  it('says nothing until there is enough to compare', () => {
    expect(comparePlan({ installments: 4, minAmount: 100 }, examplePlans)).toEqual({})
    expect(comparePlan({ aprBasisPoints: 0, maxAmount: 100 }, examplePlans)).toEqual({})
  })

  it('finds plans with the same terms', () => {
    const draft = { installments: 4, frequency: 'BIWEEKLY' as const, aprBasisPoints: 0 }

    expect(codes(comparePlan(draft, examplePlans).sameTerms)).toEqual(['PAY_IN_4'])
    expect(comparePlan({ ...draft, frequency: 'MONTHLY' }, examplePlans).sameTerms).toEqual([])
    expect(comparePlan({ ...draft, aprBasisPoints: 1 }, examplePlans).sameTerms).toEqual([])
    expect(comparePlan({ ...draft, installments: 5 }, examplePlans).sameTerms).toEqual([])
  })

  it('counts shared limits as overlapping', () => {
    expect(codes(range(100000, 100001)?.overlapping)).toEqual([
      'PAY_IN_4',
      'MONTHS_3',
      'MONTHS_6',
      'MONTHS_12',
    ])
    expect(codes(range(100, 4999)?.overlapping)).toEqual([])
  })

  it('finds the amounts no active plan accepts', () => {
    expect(range(2000, 2000000)?.newlyCovered).toEqual([
      { from: 2000, to: 4999 },
      { from: 1000001, to: 2000000 },
    ])
    expect(range(5000, 100000)?.newlyCovered).toEqual([])
    expect(range(100, 200)?.newlyCovered).toEqual([{ from: 100, to: 200 }])
  })

  it('finds a gap between plans', () => {
    const [first, , , last] = examplePlans
    const plans = [{ ...last, minAmount: 200000 }, first]

    expect(comparePlan({ minAmount: 5000, maxAmount: 300000 }, plans).amounts?.newlyCovered).toEqual(
      [{ from: 100001, to: 199999 }],
    )
  })
})
