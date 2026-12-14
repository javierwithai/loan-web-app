import { useId, type ReactNode } from 'react'
import styles from './Card.module.css'

interface Props {
  readonly title: string
  /** `panel` is a main area of a screen; `insight` is advice inside one. */
  readonly variant?: 'panel' | 'insight'
  readonly live?: boolean
  readonly children: ReactNode
}

export function Card({ title, variant = 'panel', live, children }: Props) {
  const titleId = useId()
  const Heading = variant === 'panel' ? 'h2' : 'h3'
  return (
    <section
      className={styles[variant]}
      aria-labelledby={titleId}
      aria-live={live ? 'polite' : undefined}
    >
      <Heading id={titleId}>{title}</Heading>
      {children}
    </section>
  )
}
