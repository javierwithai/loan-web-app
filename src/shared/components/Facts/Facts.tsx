import type { ReactNode } from 'react'
import styles from './Facts.module.css'

interface Props {
  /** A `div` with a `dt` and a `dd` for each fact. */
  readonly children: ReactNode
  /** Layout of one screen only. */
  readonly className?: string
}

/** A list of facts side by side, each with its name over its value. */
export function Facts({ children, className }: Props) {
  return <dl className={className ? `${styles.summary} ${className}` : styles.summary}>{children}</dl>
}
