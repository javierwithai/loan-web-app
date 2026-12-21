import { useState, type ReactNode } from 'react'
import { Frozen } from '../Frozen/Frozen'
import styles from './Transition.module.css'

interface Props {
  /** Names what is shown. When it changes, the old content fades out and then the new one fades in. */
  readonly id: string | number
  readonly children: ReactNode
}

export function Transition({ id, children }: Props) {
  const [shown, setShown] = useState(id)
  const leaving = id !== shown

  return (
    <div
      key={shown}
      className={leaving ? styles.leaving : styles.entering}
      inert={leaving}
      onAnimationEnd={(event) => {
        // Animations of what is inside end here too.
        if (leaving && event.target === event.currentTarget) {
          setShown(id)
        }
      }}
    >
      <Frozen frozen={leaving}>{children}</Frozen>
    </div>
  )
}
