import type { ReactNode } from 'react'
import { Message } from '../Message/Message'
import { errorId } from './errorId'
import styles from './Field.module.css'

interface Props {
  /** The id of the control passed as children. */
  readonly controlId: string
  readonly label: string
  readonly error?: string
  /** Keeps room for one line of error, so what is below does not move when one appears. */
  readonly reserveError?: boolean
  /** Takes the whole width there is. */
  readonly stretch?: boolean
  readonly children: ReactNode
}

export function Field({ controlId, label, error, reserveError = false, stretch = false, children }: Props) {
  const message = error && (
    <Message tone="error" id={errorId(controlId)}>
      {error}
    </Message>
  )
  const classes = [styles.field, stretch && styles.stretch, reserveError && styles.reservedField]
    .filter(Boolean)
    .join(' ')
  return (
    <div className={classes}>
      <label htmlFor={controlId}>{label}</label>
      {children}
      {reserveError ? <div className={styles.reserved}>{message}</div> : message}
    </div>
  )
}
