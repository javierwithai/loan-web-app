import { useEffect, useState } from 'react'
import type { ApiError } from '../../../shared/api/client'
import { getCustomer, listLoans } from '../api/customer'
import type { Loan, User } from '../api/types'

/** The answer to a request: the data, or the backend's sentence. */
export type Answer<T> = { readonly data: T; readonly error?: undefined } | { readonly data?: undefined; readonly error: string }

export interface CustomerData {
  readonly id: number
  readonly customer: Answer<User>
  readonly loans: Answer<Loan[]>
}

const settled = <T>(request: Promise<T>): Promise<Answer<T>> =>
  request.then(
    (data) => ({ data }),
    (error: ApiError) => ({ error: error.explanation }),
  )

/**
 * The details and the loans of a customer. When the customer changes, the data of the last one stays until the
 * new one has arrived, so the screen never shows a customer half loaded and the page does not get shorter in between.
 * `shown` is undefined until the first customer has arrived.
 */
export function useCustomerData(userId: number | undefined) {
  const [shown, setShown] = useState<CustomerData>()

  useEffect(() => {
    if (userId === undefined) {
      return
    }
    const controller = new AbortController()
    // `settled` never rejects: a failure is an answer.
    void Promise.all([settled(getCustomer(userId, controller.signal)), settled(listLoans(userId, controller.signal))]).then(
      ([customer, loans]) => !controller.signal.aborted && setShown({ id: userId, customer, loans }),
    )
    return () => controller.abort()
  }, [userId])

  /** Asks for the loans of a customer shown again, keeping the ones it has until the answer. If another customer is shown by then, the answer is not used. */
  function reloadLoans(id: number) {
    void settled(listLoans(id)).then((loans) =>
      setShown((current) => (current!.id === id ? { ...current!, loans } : current)),
    )
  }

  return { shown, reloadLoans }
}
