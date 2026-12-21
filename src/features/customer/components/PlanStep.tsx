import { Button } from '../../../shared/components/Button/Button'
import { Message } from '../../../shared/components/Message/Message'
import { Transition } from '../../../shared/components/Transition/Transition'
import { PlanOptions, QuotePanel } from '../../quotes'
import type { PlanChoice } from '../hooks/usePlanChoice'
import { revealOnMount } from './focusOnMount'
import type { Choice } from './TakeLoan'
import styles from './TakeLoan.module.css'

interface Props extends Pick<PlanChoice, 'plans' | 'quote' | 'selected' | 'select'> {
  readonly onBack: () => void
  readonly onContinue: (choice: Choice) => void
}

export function PlanStep({ plans, quote, selected, select, onBack, onContinue }: Props) {
  const shown = quote.quote
  const planName = plans.data?.find((plan) => plan.code === shown?.plan)?.name ?? shown?.plan

  return (
    <div className={styles.step}>
      <button type="button" onClick={onBack}>
        Back
      </button>
      <Transition id={plans.loading ? 'loading' : 'answered'}>
        {plans.error ? (
          <Message tone="error" role="alert">
            {plans.error.explanation}
          </Message>
        ) : (
          <PlanOptions
            centered
            loading={plans.loading}
            plans={plans.data}
            quoting={
              selected === undefined
                ? undefined
                : { code: selected, loading: quote.loading, error: quote.error?.explanation }
            }
            onSelect={select}
          />
        )}
      </Transition>
      {shown && (
        <Transition id={quote.answers}>
          <div className={styles.step} ref={revealOnMount} tabIndex={-1}>
            <QuotePanel quote={shown} planName={planName!} />
            {/* While another quote is asked for, this one is about to leave. */}
            <Button
              variant="primary"
              aria-disabled={quote.loading}
              onClick={() => !quote.loading && onContinue({ quote: shown, planName: planName! })}
            >
              Continue
            </Button>
          </div>
        </Transition>
      )}
    </div>
  )
}
