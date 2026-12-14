import { useState } from 'react'
import { Button } from '../../../shared/components/Button/Button'
import styles from './RetireButton.module.css'

interface Props {
  readonly code: string
  readonly onConfirm: () => Promise<void>
}

// Stable identity, so focus moves only when the element appears.
const focusOnMount = (element: HTMLButtonElement | null) => element?.focus()

export function RetireButton({ code, onConfirm }: Props) {
  const [step, setStep] = useState<'idle' | 'confirming' | 'cancelled' | 'sending'>('idle')

  async function confirm() {
    setStep('sending')
    await onConfirm()
    setStep('idle')
  }

  if (step === 'idle' || step === 'cancelled') {
    return (
      <button
        type="button"
        ref={step === 'cancelled' ? focusOnMount : undefined}
        aria-label={`Retire ${code}`}
        onClick={() => setStep('confirming')}
      >
        Retire
      </button>
    )
  }

  return (
    <fieldset className={styles.retireConfirmation}>
      <legend>Retire {code}? This cannot be undone.</legend>
      <Button variant="destructive" disabled={step === 'sending'} onClick={confirm}>
        Yes, retire
      </Button>
      <button
        type="button"
        ref={focusOnMount}
        disabled={step === 'sending'}
        onClick={() => setStep('cancelled')}
      >
        Cancel
      </button>
    </fieldset>
  )
}
