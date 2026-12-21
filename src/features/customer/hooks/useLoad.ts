import { useEffect, useState } from 'react'
import type { ApiError } from '../../../shared/api/client'

export interface LoadState<T> {
  data?: T
  error?: string
}

/** Loads once. Neither `data` nor `error` means it is still loading. `load` must not change between renders. */
export function useLoad<T>(load: (signal: AbortSignal) => Promise<T>): LoadState<T> {
  const [state, setState] = useState<LoadState<T>>({})

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal).then(
      (data) => !controller.signal.aborted && setState({ data }),
      (error: ApiError) => !controller.signal.aborted && setState({ error: error.explanation }),
    )
    return () => controller.abort()
  }, [load])

  return state
}
