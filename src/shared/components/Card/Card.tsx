import { useId, type ReactNode } from 'react'
import styles from './Card.module.css'

interface Props {
  readonly title: string
  /** A panel that is the point of the screen, such as a result: its title stands out more. */
  readonly prominent?: boolean
  readonly children: ReactNode
}

export function Card({ title, prominent = false, children }: Props) {
  const titleId = useId()
  return (
    <section className={prominent ? `${styles.panel} ${styles.prominent}` : styles.panel} aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {children}
    </section>
  )
}
