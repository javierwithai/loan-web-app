import type { Quote } from '../../features/quotes/api/types'

/** The example of the backend spec: `amount=30000&plan=MONTHS_3&startDate=2026-03-20`. */
export const exampleQuote: Quote = {
  amount: 30000,
  plan: 'MONTHS_3',
  frequency: 'MONTHLY',
  aprBasisPoints: 0,
  startDate: '2026-03-20',
  installments: [
    { number: 1, dueDate: '2026-04-30', principal: 10000, interest: 0, total: 10000 },
    { number: 2, dueDate: '2026-05-31', principal: 10000, interest: 0, total: 10000 },
    { number: 3, dueDate: '2026-06-30', principal: 10000, interest: 0, total: 10000 },
  ],
  totalInterest: 0,
  totalToPay: 30000,
  notices: [
    {
      code: 'FIRST_INSTALLMENT_POSTPONED',
      params: { dueDate: '2026-04-30', postponedFrom: '2026-03-31' },
      message:
        'Your first payment is due on April 30, 2026 and not on March 31, 2026, because fewer than 15 days are left in March.',
    },
  ],
}

/** A quote with interest and no notice, to have something to show: the mock does not calculate. */
export const quoteWithInterest: Quote = {
  amount: 20000,
  plan: 'PAY_IN_4',
  frequency: 'BIWEEKLY',
  aprBasisPoints: 1000,
  startDate: '2026-12-20',
  installments: [
    { number: 1, dueDate: '2027-01-03', principal: 5000, interest: 100, total: 5100 },
    { number: 2, dueDate: '2027-01-17', principal: 5000, interest: 75, total: 5075 },
    { number: 3, dueDate: '2027-01-31', principal: 5000, interest: 50, total: 5050 },
    { number: 4, dueDate: '2027-02-14', principal: 5000, interest: 25, total: 5025 },
  ],
  totalInterest: 250,
  totalToPay: 20250,
  notices: [],
}
