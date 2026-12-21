import { useEffect, useId, useRef, type ReactNode } from 'react'
import styles from './Modal.module.css'

interface Props {
  readonly title: string
  readonly open: boolean
  /** Called when the popup closes, by its button or by Escape. */
  readonly onClose: () => void
  readonly children: ReactNode
}

/**
 * A popup on the native dialog, which keeps focus inside, closes on Escape and returns focus.
 * The content stays mounted while closed, so what the user typed is still there when it opens again.
 */
export function Modal({ title, open, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current!
    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog ref={ref} className={styles.popup} aria-labelledby={titleId} onClose={onClose}>
      <header className={styles.heading}>
        <h2 id={titleId}>{title}</h2>
        <button type="button" onClick={onClose}>
          Close
        </button>
      </header>
      {children}
    </dialog>
  )
}
