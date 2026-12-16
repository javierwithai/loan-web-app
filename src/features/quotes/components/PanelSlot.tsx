import type { ReactNode } from 'react'
import { scrollToTop } from '../../../shared/scroll'
import styles from './PanelSlot.module.css'

interface Props {
  /** The slot is the last thing on the screen, so it has room to be scrolled up to the top of the page. */
  readonly last?: boolean
  /** What it shows no longer matches the form: it fades away and can no longer be reached. */
  readonly outdated?: boolean
  readonly children: ReactNode
}

// Called when the slot appears. A slot is made again whenever the page should move to it, so it moves each time.
function moveToSlot(slot: HTMLElement | null) {
  if (slot) {
    scrollToTop(slot)
  }
}

/** Holds a panel of the quote screen: it fades in, can be scrolled to, and fades away when outdated. */
export function PanelSlot({ last = false, outdated = false, children }: Props) {
  const classes = [styles.slot, last && styles.last, outdated && styles.outdated].filter(Boolean).join(' ')
  return (
    <div ref={moveToSlot} className={classes} aria-hidden={outdated || undefined} inert={outdated}>
      <div className={styles.content}>{children}</div>
    </div>
  )
}
