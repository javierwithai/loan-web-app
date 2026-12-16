import { useState, type SubmitEvent } from 'react'
import { parseHundredths } from '../../../shared/format'
import styles from './AmountFilter.module.css'

interface Props {
  /** Receives cents, or the text as typed if it cannot be converted, or undefined to remove the filter. */
  readonly onChange: (amount: number | string | undefined) => void
}

export function AmountFilter({ onChange }: Props) {
  const [text, setText] = useState('')

  function apply(event: SubmitEvent) {
    event.preventDefault()
    const typed = text.trim()
    // The backend judges the amount, including text that is not a number.
    onChange(typed === '' ? undefined : (parseHundredths(typed) ?? typed))
  }

  function clear() {
    setText('')
    onChange(undefined)
  }

  return (
    <form className={styles.amountFilter} onSubmit={apply} noValidate>
      <label htmlFor="filter-amount">Show plans that accept (USD)</label>
      <input
        id="filter-amount"
        inputMode="decimal"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <button type="submit">Apply</button>
      <button type="button" onClick={clear}>
        Clear
      </button>
    </form>
  )
}
