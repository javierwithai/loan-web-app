import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Frozen } from '../Frozen/Frozen'
import styles from './Modal.module.css'

interface Props {
  readonly title: string
  readonly open: boolean
  /** Takes the whole screen but for a margin, whatever it holds. It fades in and out. */
  readonly full?: boolean
  /** Fades in and out at its normal size, like the other popups. */
  readonly fading?: boolean
  /** With `full`: 40% of the width, centered, for a short form. */
  readonly narrow?: boolean
  /** A small popup that asks a question, fading in and out. It has no close button: its content offers the answers. */
  readonly confirmation?: boolean
  /** Called when the popup closes, by its button, if it has one, or by Escape. */
  readonly onClose: () => void
  readonly children: ReactNode
}

/**
 * A popup on the native dialog, which keeps focus inside, closes on Escape and returns focus.
 * The content stays mounted while closed, so what the user typed is still there when it opens again.
 */
export function Modal({ title, open, full = false, narrow = false, fading = false, confirmation = false, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  // A popup that fades stays for a moment after `open` is off, as it was, while it fades out.
  const [kept, setKept] = useState(open)
  if (open && !kept) {
    setKept(true)
  }
  const fades = full || fading || confirmation
  const closing = fades && kept && !open
  const showing = open || closing
  const classes = [
    styles.popup,
    full && styles.full,
    full && narrow && styles.narrow,
    fading && styles.fading,
    confirmation && styles.confirmation,
    closing && styles.closing,
  ].filter(Boolean).join(' ')

  useEffect(() => {
    const dialog = ref.current!
    if (showing && !dialog.open) {
      dialog.showModal()
    } else if (!showing && dialog.open) {
      dialog.close()
    }
  }, [showing])

  return (
    <dialog
      ref={ref}
      className={classes}
      aria-labelledby={titleId}
      onClose={onClose}
      // Escape would close it at once: ask to close instead, so it fades out.
      onCancel={(event) => {
        if (fades) {
          event.preventDefault()
          onClose()
        }
      }}
      onAnimationEnd={(event) => {
        if (closing && event.target === event.currentTarget) {
          setKept(false)
        }
      }}
    >
      <header className={styles.heading}>
        <h2 id={titleId}>{title}</h2>
        {!confirmation && (
          <button type="button" onClick={onClose}>
            Close
          </button>
        )}
      </header>
      <Frozen frozen={closing}>{children}</Frozen>
    </dialog>
  )
}
