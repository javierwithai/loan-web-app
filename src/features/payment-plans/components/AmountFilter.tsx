import { useState, type SubmitEvent } from 'react'
import { Message } from '../../../shared/components/Message/Message'
import { parseHundredths } from '../model/format'
import styles from './AmountFilter.module.css'

interface Props {
  /** Receives cents, or undefined to remove the filter. */
  readonly onChange: (amount: number | undefined) => void
}

export function AmountFilter({ onChange }: Props) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  function apply(event: SubmitEvent) {
    event.preventDefault()
    const amount = text.trim() === '' ? undefined : parseHundredths(text)
    if (text.trim() !== '' && amount === undefined) {
      setError('Enter a number with up to 2 decimals, such as 150 or 150.50.')
      return
    }
    setError('')
    onChange(amount)
  }

  function clear() {
    setText('')
    setError('')
    onChange(undefined)
  }

  return (
    <form className={styles.amountFilter} onSubmit={apply} noValidate>
      <label htmlFor="filter-amount">Show plans that accept (USD)</label>
      <input
        id="filter-amount"
        inputMode="decimal"
        value={text}
        aria-invalid={error !== ''}
        aria-describedby={error ? 'filter-amount-error' : undefined}
        onChange={(event) => setText(event.target.value)}
      />
      <button type="submit">Apply</button>
      <button type="button" onClick={clear}>
        Clear
      </button>
      {error && (
        <Message tone="error" id="filter-amount-error" role="alert">
          {error}
        </Message>
      )}
    </form>
  )
}
