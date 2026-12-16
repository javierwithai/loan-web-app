import type { ReactNode } from 'react'
import styles from './OptionCard.module.css'

interface Props {
  /** Names the option. Shown apart from the rest. */
  readonly title: string
  readonly children: ReactNode
  /** What the user can do with the option, such as a button. */
  readonly action: ReactNode
}

/** One choice among several, for a grid of options. */
export function OptionCard({ title, children, action }: Props) {
  return (
    <article className={styles.option}>
      <header className={styles.title}>
        <h3>{title}</h3>
      </header>
      <div className={styles.details}>{children}</div>
      <footer className={styles.action}>{action}</footer>
    </article>
  )
}
