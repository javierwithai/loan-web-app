import type { ReactNode } from 'react'
import { Message } from '../Message/Message'
import { errorId } from './errorId'
import styles from './Field.module.css'

interface Props {
  /** The id of the control passed as children. */
  readonly controlId: string
  readonly label: string
  readonly error?: string
  readonly children: ReactNode
}

export function Field({ controlId, label, error, children }: Props) {
  return (
    <div className={styles.field}>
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
