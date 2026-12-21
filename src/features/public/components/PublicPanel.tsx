import { QuotePage } from '../../quotes'
import { Button } from '../../../shared/components/Button/Button'
import { Card } from '../../../shared/components/Card/Card'
import styles from './PublicPanel.module.css'

interface Props {
  /** Asks the shell to show the customer panel. */
  readonly onGoToCustomer: () => void
}

// Placeholder copy until Product provides the wording (OPEN_QUESTIONS.md #14).
export function PublicPanel({ onGoToCustomer }: Props) {
  return (
    <>
      <Card title="Welcome to the loan app" prominent>
        <p>Split a purchase into simple payments, with the plan that suits you.</p>
      </Card>
      <Card title="Here is how it works, simple!">
        <ol>
          <li>Tell us how much your purchase costs.</li>
          <li>See the payment plans you can choose from.</li>
          <li>Pick one and see exactly what you will pay and when.</li>
        </ol>
      </Card>
      <section aria-labelledby="try-it-title" className={styles.tryIt}>
        <header className={styles.intro}>
          <h2 id="try-it-title">Try it</h2>
          <p>No sign-in needed. Enter a purchase and see what you would pay.</p>
        </header>
        <QuotePage />
      </section>
      <footer className={styles.next}>
        <Button variant="primary" onClick={onGoToCustomer}>
          Go to customer section
        </Button>
      </footer>
    </>
  )
}
