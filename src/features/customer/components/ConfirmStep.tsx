import { Button } from '../../../shared/components/Button/Button'
import { Card } from '../../../shared/components/Card/Card'
import { Message } from '../../../shared/components/Message/Message'
import { QuoteResult } from '../../quotes'
import type { Choice } from './TakeLoan'
import styles from './TakeLoan.module.css'

interface Props extends Choice {
  readonly sending: boolean
  readonly error?: string
  readonly onBack: () => void
  readonly onConfirm: () => void
}

export function ConfirmStep({ quote, planName, sending, error, onBack, onConfirm }: Props) {
  return (
    <div className={styles.step}>
      <button type="button" onClick={onBack}>
        Back
      </button>
      <Card title="Summary" prominent>
        <QuoteResult quote={quote} planName={planName} withSchedule={false} />
        <div className={styles.aboveConfirm}>
          {error && (
            <Message tone="error" role="alert">
              {error}
            </Message>
          )}
        </div>
        {/* Not `disabled`, which would drop the focus of the button while sending. */}
        <Button variant="primary" aria-disabled={sending} onClick={() => !sending && onConfirm()}>
          I want it
        </Button>
      </Card>
    </div>
  )
}
