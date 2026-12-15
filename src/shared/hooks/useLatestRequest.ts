import { useEffect, useRef, useState } from 'react'
import type { ApiError } from '../api/client'

export interface RequestState<T> {
  loading: boolean
  /** The last answer, kept while a new request runs. */
  data?: T
  error?: ApiError
  /** How many answers were received. A new answer, even the same, is a new number. */
  answers: number
}

/** Makes requests on demand. A new request replaces the one still running, and the old answer is ignored. */
export function useLatestRequest<A, T>(call: (argument: A, signal: AbortSignal) => Promise<T>) {
  const [state, setState] = useState<RequestState<T>>({ loading: false, answers: 0 })
  const running = useRef<AbortController>(undefined)

  useEffect(() => () => running.current?.abort(), [])

  function run(argument: A) {
    running.current?.abort()
    const controller = new AbortController()
    running.current = controller
    setState((current) => ({ ...current, loading: true, error: undefined }))
    call(argument, controller.signal).then(
      (data) => !controller.signal.aborted && setState((c) => ({ loading: false, data, answers: c.answers + 1 })),
      (error: ApiError) =>
        !controller.signal.aborted && setState((c) => ({ loading: false, error, answers: c.answers + 1 })),
    )
  }

  /** Forgets the last answer and stops what is running. */
  function reset() {
    running.current?.abort()
    setState((current) => ({ loading: false, answers: current.answers }))
  }

  return { ...state, run, reset }
}
