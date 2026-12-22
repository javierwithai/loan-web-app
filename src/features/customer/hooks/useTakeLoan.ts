import { useEffect, useRef, useState } from 'react'
import { env } from '../../../config/env'
import type { ApiError } from '../../../shared/api/client'
import { parseWhole } from '../../../shared/format'
import { createLoan } from '../api/customer'

// Not `randomUUID`, which browsers only offer on HTTPS and localhost.
function newKey(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** Takes a loan. The same loan asked for again goes with the same key, so the backend does not create it twice. */
export function useTakeLoan(userId: number, onLoansChanged: () => void, onDone: () => void) {
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string>()
  const attempt = useRef<{ loan: string; key: string }>(undefined)
  const shown = useRef(true)

  useEffect(() => {
    shown.current = true
    return () => {
      shown.current = false
    }
  }, [])

  async function take(amount: string, plan: string) {
    const request = { merchantId: parseWhole(env.defaultMerchantId) ?? env.defaultMerchantId, amount, plan }
    const loan = JSON.stringify(request)
    if (attempt.current?.loan !== loan) {
      attempt.current = { loan, key: newKey() }
    }
    setSending(true)
    setError(undefined)
    try {
      await createLoan(userId, request, attempt.current.key)
    } catch (failure) {
      const { explanation, code } = failure as ApiError
      setError(explanation)
      setSending(false)
      // It was done before, so the list may not have it yet.
      if (code === 'OPERATION_ALREADY_PERFORMED') {
        onLoansChanged()
      }
      return
    }
    onLoansChanged()
    // The popup may have been closed, and even opened again, while the request was on its way.
    if (shown.current) {
      onDone()
    }
  }

  return { sending, error, take, reset: () => setError(undefined) }
}
