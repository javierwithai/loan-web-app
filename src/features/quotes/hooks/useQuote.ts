import { useLatestRequest } from '../../../shared/hooks/useLatestRequest'
import { getQuote } from '../api/quotes'

/** Asks for quotes. A new request replaces the one still running, and its answer is ignored. */
export function useQuote() {
  const { loading, data, error, answers, run, reset } = useLatestRequest(getQuote)
  return { loading, quote: data, error, answers, request: run, reset }
}
