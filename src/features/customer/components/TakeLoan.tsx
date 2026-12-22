import { useState } from 'react'
import { Steps } from '../../../shared/components/Steps/Steps'
import { Transition } from '../../../shared/components/Transition/Transition'
import { useLatestRequest } from '../../../shared/hooks/useLatestRequest'
import { parseHundredths } from '../../../shared/format'
import type { Quote } from '../../quotes'
import { getCreditDecision } from '../api/customer'
import { usePlanChoice } from '../hooks/usePlanChoice'
import { useTakeLoan } from '../hooks/useTakeLoan'
import { AmountStep } from './AmountStep'
import { ConfirmStep } from './ConfirmStep'
import { focusOnMount } from './focusOnMount'
import { PlanStep } from './PlanStep'

const STEPS = ['Amount', 'Plan', 'Confirm']

export interface Choice {
  readonly quote: Quote
  readonly planName: string
}

interface Props {
  readonly userId: number
  /** The customer's loans are no longer the ones listed. */
  readonly onLoansChanged: () => void
  readonly onDone: () => void
}

export function TakeLoan({ userId, onLoansChanged, onDone }: Props) {
  const [typed, setTyped] = useState('')
  // What the decision was asked for: cents, or the text as typed. The next steps are for this amount.
  const [amount, setAmount] = useState<number | string>()
  const [choice, setChoice] = useState<Choice>()
  // Back at the first step, focus moves to it. When the popup opens, the browser places it.
  const [returned, setReturned] = useState(false)
  const decision = useLatestRequest((asked: number | string | undefined, signal: AbortSignal) =>
    getCreditDecision(userId, asked, signal),
  )
  const plan = usePlanChoice()
  const loan = useTakeLoan(userId, onLoansChanged, onDone)

  const approved = decision.data?.result === 'APPROVED'
  let step = 0
  if (approved) {
    step = choice ? 2 : 1
  }

  function check() {
    const text = typed.trim()
    const asked = text === '' ? undefined : (parseHundredths(text) ?? text)
    setAmount(asked)
    decision.run(asked)
    // Asked at once, so they are there when the step is.
    plan.ask(asked)
  }

  function back() {
    loan.reset()
    if (choice) {
      setChoice(undefined)
    } else {
      decision.reset()
      plan.reset()
      setReturned(true)
    }
  }

  return (
    <>
      <Steps steps={STEPS} current={step} />
      <Transition id={step}>
        {step === 0 && (
          <div ref={returned ? focusOnMount : undefined} tabIndex={-1}>
            <AmountStep
              amount={typed}
              onAmountChange={(text) => {
                setTyped(text)
                // What was answered is about another amount.
                decision.reset()
              }}
              checking={decision.loading}
              reasons={decision.data?.reasons}
              error={decision.error}
              onSubmit={check}
            />
          </div>
        )}
        {step === 1 && (
          <div ref={focusOnMount} tabIndex={-1}>
            <PlanStep {...plan} onBack={back} onContinue={setChoice} />
          </div>
        )}
        {step === 2 && choice && (
          <div ref={focusOnMount} tabIndex={-1}>
            <ConfirmStep
              {...choice}
              sending={loan.sending}
              error={loan.error}
              onBack={back}
              onConfirm={() => loan.take(String(amount), choice.quote.plan)}
            />
          </div>
        )}
      </Transition>
    </>
  )
}
