import styles from './StatusBadge.module.css'

export function StatusBadge({ active }: { readonly active: boolean }) {
  return active ? (
    <span className={styles.active}>Active</span>
  ) : (
    <span className={styles.retired}>Retired</span>
  )
}
