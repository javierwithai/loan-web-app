import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import styles from './Select.module.css'

export interface SelectOption {
  readonly value: string
  readonly label: string
}

interface Props {
  /** The id of the control, for its `label`. */
  readonly id: string
  readonly options: readonly SelectOption[]
  /** The value chosen, or none. */
  readonly value?: string
  /** What shows while no option is chosen. */
  readonly placeholder: string
  readonly disabled?: boolean
  readonly onChange: (value: string) => void
}

/**
 * A choice among options, drawn with the theme. The list of a native `select` is drawn by the system and cannot be
 * styled. It follows the pattern of a select-only combobox: the keyboard moves through the options as in a native one.
 */
export function Select({ id, options, value, placeholder, disabled = false, onChange }: Props) {
  const listId = useId()
  const list = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const chosen = options.findIndex((option) => option.value === value)

  useEffect(() => {
    if (open) {
      list.current!.children[active].scrollIntoView({ block: 'nearest' })
    }
  }, [open, active])

  function show() {
    setActive(Math.max(chosen, 0))
    setOpen(true)
  }

  function choose(index: number) {
    setOpen(false)
    onChange(options[index].value)
  }

  function move(index: number) {
    setActive(Math.min(Math.max(index, 0), options.length - 1))
  }

  function onKeyDown(event: KeyboardEvent) {
    const handled = ['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' ', 'Escape']
    if (!handled.includes(event.key)) {
      return
    }
    event.preventDefault()
    if (!open) {
      if (event.key !== 'Escape') {
        show()
      }
      return
    }
    switch (event.key) {
      case 'ArrowDown':
        move(active + 1)
        break
      case 'ArrowUp':
        move(active - 1)
        break
      case 'Home':
        move(0)
        break
      case 'End':
        move(options.length - 1)
        break
      case 'Escape':
        setOpen(false)
        break
      default:
        choose(active)
    }
  }

  return (
    <div className={styles.select}>
      <button
        id={id}
        type="button"
        role="combobox"
        className={styles.trigger}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        // A click on an option keeps the focus here, so leaving the control is what closes the list.
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      >
        <span>{chosen >= 0 ? options[chosen].label : placeholder}</span>
      </button>
      <ul
        ref={list}
        id={listId}
        role="listbox"
        aria-labelledby={id}
        className={styles.list}
        hidden={!open}
        onMouseDown={(event) => event.preventDefault()}
      >
        {options.map((option, index) => (
          <li
            key={option.value}
            id={`${listId}-${index}`}
            role="option"
            aria-selected={index === chosen}
            className={index === active ? `${styles.option} ${styles.active}` : styles.option}
            onMouseMove={() => setActive(index)}
            onClick={() => choose(index)}
          >
            {option.label}
          </li>
        ))}
      </ul>
    </div>
  )
}
