import type { SubmitEvent } from 'react'
import type { ApiError } from '../../../shared/api/client'
import { splitError } from '../../../shared/api/splitError'
import { Button } from '../../../shared/components/Button/Button'
import { errorId } from '../../../shared/components/Field/errorId'
import { Field } from '../../../shared/components/Field/Field'
import { Message } from '../../../shared/components/Message/Message'
import type { CreditDecision } from '../api/types'
import styles from './TakeLoan.module.css'

interface Props {
  /** As typed. */
  readonly amount: string
  readonly onAmountChange: (amount: string) => void
  readonly checking: boolean
  /** Why the amount was declined. */
  readonly reasons?: CreditDecision['reasons']
  readonly error?: ApiError
  readonly onSubmit: () => void
}

export function AmountStep({ amount, onAmountChange, checking, reasons, error, onSubmit }: Props) {
  const split = splitError(error, 'amount')

  function submit(event: SubmitEvent) {
    event.preventDefault()
    if (!checking) {
      onSubmit()
    }
  }

  return (
    <form className={styles.step} onSubmit={submit} noValidate>
      <div className={styles.aboveContinue}>
        <Field controlId="loan-amount" label="What quantity do you want to finance? (USD)" stretch>
          <input
            id="loan-amount"
            inputMode="decimal"
            autoComplete="off"
            aria-invalid={Boolean(split.field)}
            aria-describedby={split.field ? errorId('loan-amount') : undefined}
            value={amount}
            onChange={(event) => onAmountChange(event.target.value)}
          />
        </Field>
        {/* Every message goes in one place, which is there without them too, so the button never moves. */}
        <div className={styles.messages}>
          {split.field && (
            <Message tone="error" id={errorId('loan-amount')}>
              {split.field}
            </Message>
          )}
          {split.general && (
            <Message tone="error" role="alert">
              {split.general}
            </Message>
          )}
          {reasons && reasons.length > 0 && (
            <Message tone="error" role="alert">
              {reasons.map((reason) => reason.message).join(' ')}
            </Message>
          )}
        </div>
      </div>
      {/* Not `disabled`, which would drop the focus of the button while checking. */}
      <Button variant="primary" type="submit" aria-disabled={checking}>
        Continue
      </Button>
    </form>
  )
}
