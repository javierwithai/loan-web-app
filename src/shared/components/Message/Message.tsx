import type { ReactNode } from 'react'
import styles from './Message.module.css'

interface Props {
  readonly tone: 'error' | 'success' | 'warning'
  readonly id?: string
  readonly role?: 'alert' | 'status'
  readonly children: ReactNode
}

export function Message({ tone, id, role, children }: Props) {
  return (
    <p id={id} role={role} className={styles[tone]}>
      {children}
    </p>
  )
}
