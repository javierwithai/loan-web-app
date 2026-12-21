import { useState, type SubmitEvent } from 'react'
import type { ApiError } from '../../../shared/api/client'
import { splitError } from '../../../shared/api/splitError'
import { Button } from '../../../shared/components/Button/Button'
import { errorId } from '../../../shared/components/Field/errorId'
import { Field } from '../../../shared/components/Field/Field'
import { Message } from '../../../shared/components/Message/Message'
import { parseHundredths } from '../../../shared/format'
import styles from './OptionsForm.module.css'

/** The purchase amount: cents, or the text as typed if it cannot be converted. Empty is left out. */
export interface Purchase {
  amount?: number | string
}

interface Props {
  readonly loading: boolean
  readonly error?: ApiError
  /** The start date as typed. The screen keeps it, because a quote uses the date as it is when an option is selected. */
  readonly startDate: string
  readonly onStartDateChange: (startDate: string) => void
  readonly onSubmit: (purchase: Purchase) => void
  /** The user is typing another amount, so what was shown for the old one is out of date. */
  readonly onAmountEdit: () => void
}

export function OptionsForm({ loading, error, startDate, onStartDateChange, onSubmit, onAmountEdit }: Props) {
  const [amount, setAmount] = useState('')
  // An error is out of date once the user changes the field it is about.
  const [amountEdited, setAmountEdited] = useState(false)

  const split = splitError(error, 'amount')
  const amountError = amountEdited ? undefined : split.field

  function submit(event: SubmitEvent) {
    event.preventDefault()
    setAmountEdited(false)
    const typed = amount.trim()
    onSubmit({ amount: typed === '' ? undefined : (parseHundredths(typed) ?? typed) })
  }

  return (
    <form className={styles.optionsForm} onSubmit={submit} noValidate>
      <div className={styles.fields}>
        <Field controlId="quote-amount" label="Purchase amount (USD)" error={amountError}>
          <input
            id="quote-amount"
            inputMode="decimal"
            autoComplete="off"
            aria-invalid={Boolean(amountError)}
            aria-describedby={amountError ? errorId('quote-amount') : undefined}
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value)
              setAmountEdited(true)
              onAmountEdit()
            }}
          />
        </Field>
        <Field controlId="quote-start-date" label="Start date (optional)">
          <input
            id="quote-start-date"
            type="date"
            value={startDate}
            onChange={(event) => onStartDateChange(event.target.value)}
          />
        </Field>
      </div>
      {split.general && (
        <Message tone="error" role="alert">
          {split.general}
        </Message>
      )}
      <Button variant="primary" type="submit" disabled={loading}>
        {loading ? 'Loading options…' : 'See options'}
      </Button>
    </form>
  )
}
