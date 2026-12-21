import type { ReactNode } from 'react'
import { Message } from '../Message/Message'
import { errorId } from './errorId'
import styles from './Field.module.css'

interface Props {
  /** The id of the control passed as children. */
  readonly controlId: string
  readonly label: string
  readonly error?: string
  /** Takes the whole width there is. */
  readonly stretch?: boolean
  readonly children: ReactNode
}

export function Field({ controlId, label, error, stretch = false, children }: Props) {
  return (
    <div className={stretch ? `${styles.field} ${styles.stretch}` : styles.field}>
      <label htmlFor={controlId}>{label}</label>
      {children}
      {error && (
        <Message tone="error" id={errorId(controlId)}>
          {error}
        </Message>
      )}
    </div>
  )
}
