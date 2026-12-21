import { memo, type ReactNode } from 'react'

interface Props {
  readonly frozen: boolean
  readonly children: ReactNode
}

/** Not rendered again while frozen, so what is leaving the screen stays as it was. */
export const Frozen = memo(
  ({ children }: Props) => children,
  (_, next) => next.frozen,
)
