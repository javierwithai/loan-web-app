import type { ReactNode } from 'react'
import styles from './DataTable.module.css'

interface Props {
  /** A `caption`, a `thead` and a `tbody`, as for any table. */
  readonly children: ReactNode
}

/** A table whose header stands apart from the rows, and whose rows alternate in color on wide screens. */
export function DataTable({ children }: Props) {
  return <table className={styles.table}>{children}</table>
}
