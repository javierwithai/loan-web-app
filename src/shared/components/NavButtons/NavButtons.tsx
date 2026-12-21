import styles from './NavButtons.module.css'

interface Item {
  readonly id: string
  readonly label: string
}

interface Props {
  /** Names the navigation for screen readers. */
  readonly label: string
  readonly items: readonly Item[]
  /** The `id` of the item that is shown now. */
  readonly active: string
  readonly onSelect: (id: string) => void
}

/** Buttons that move between the panels of the app. The current one is marked with `aria-current`. */
export function NavButtons({ label, items, active, onSelect }: Props) {
  return (
    <nav aria-label={label} className={styles.list}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-current={item.id === active ? 'page' : undefined}
          className={item.id === active ? styles.current : undefined}
          onClick={() => onSelect(item.id)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  )
}
