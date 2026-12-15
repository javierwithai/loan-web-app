import { useId, type ReactNode } from 'react'
import styles from './Card.module.css'

interface Props {
  readonly title: string
  readonly children: ReactNode
}

export function Card({ title, children }: Props) {
  const titleId = useId()
  return (
    <section className={styles.panel} aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {children}
    </section>
  )
}
