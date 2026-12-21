import type { Loan, User } from '../../features/customer/api/types'

export const exampleUser: User = {
  id: 1000,
  firstName: 'Lucía',
  lastName: 'Fernández',
  age: 29,
  email: 'lucia.fernandez@example.com',
  creditLimit: 150000,
  createdAt: '2026-12-21T09:42:01Z',
}

/** Newest first, with every installment state: paid, not paid and none. */
export const exampleLoans: Loan[] = [
  {
    id: 2,
    userId: 1000,
    merchantId: 1,
    amount: 30000,
    startDate: '2026-10-18',
    plan: 'MONTHS_3',
    frequency: 'MONTHLY',
    aprBasisPoints: 0,
    status: 'ACTIVE',
    installments: [
      { number: 1, dueDate: '2026-11-30', principal: 10000, interest: 0, total: 10000, state: 'PAID' },
      { number: 2, dueDate: '2026-12-18', principal: 10000, interest: 0, total: 10000, state: 'NOT_PAID' },
      { number: 3, dueDate: '2027-01-31', principal: 10000, interest: 0, total: 10000, state: null },
    ],
    totalInterest: 0,
    totalToPay: 30000,
    createdAt: '2026-10-18T10:15:30Z',
  },
  {
    id: 1,
    userId: 1000,
    merchantId: 1,
    amount: 20000,
    startDate: '2026-08-01',
    plan: 'PAY_IN_4',
    frequency: 'BIWEEKLY',
    aprBasisPoints: 1000,
    status: 'ACTIVE',
    installments: [
      { number: 1, dueDate: '2026-08-15', principal: 10000, interest: 100, total: 10100, state: 'PAID' },
      { number: 2, dueDate: '2026-08-29', principal: 10000, interest: 50, total: 10050, state: 'PAID' },
    ],
    totalInterest: 150,
    totalToPay: 20150,
    createdAt: '2026-08-01T08:00:00Z',
  },
]
