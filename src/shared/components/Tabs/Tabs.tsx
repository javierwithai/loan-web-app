import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import styles from './Tabs.module.css'

interface Tab {
  readonly id: string
  readonly label: string
  readonly content: ReactNode
}

interface Props {
  /** Names the group of tabs for screen readers. */
  readonly label: string
  readonly tabs: readonly Tab[]
}

/**
 * Screens as tabs. Every panel stays mounted, so what the user typed in a screen is still there when they come back.
 * Arrow keys, Home and End move between tabs.
 */
export function Tabs({ label, tabs }: Props) {
  const base = useId()
  const [active, setActive] = useState(0)
  const buttons = useRef<HTMLButtonElement[]>([])

  function move(event: KeyboardEvent) {
    const last = tabs.length - 1
    const targets = new Map([
      ['ArrowRight', active === last ? 0 : active + 1],
      ['ArrowLeft', active === 0 ? last : active - 1],
      ['Home', 0],
      ['End', last],
    ])
    const target = targets.get(event.key)
    if (target === undefined) {
      return
    }
    event.preventDefault()
    setActive(target)
    buttons.current[target].focus()
  }

  return (
    <>
      <div role="tablist" aria-label={label} className={styles.tabList}>
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(element) => {
              if (element) {
                buttons.current[index] = element
              }
            }}
            id={`${base}-tab-${tab.id}`}
            role="tab"
            type="button"
            aria-selected={index === active}
            aria-controls={`${base}-panel-${tab.id}`}
            tabIndex={index === active ? 0 : -1}
            className={index === active ? styles.selected : styles.tab}
            onClick={() => setActive(index)}
            onKeyDown={move}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, index) => (
        <div
          key={tab.id}
          id={`${base}-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`${base}-tab-${tab.id}`}
          hidden={index !== active}
          className={styles.panel}
        >
          {tab.content}
        </div>
      ))}
    </>
  )
}
