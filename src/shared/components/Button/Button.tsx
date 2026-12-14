import type { ComponentProps } from 'react'
import styles from './Button.module.css'

interface Props extends ComponentProps<'button'> {
  /** The role of the action. A plain `<button>` is a secondary action. */
  readonly variant: 'primary' | 'destructive'
}

export function Button({ variant, type = 'button', ...props }: Props) {
  return <button {...props} type={type} className={styles[variant]} />
}
