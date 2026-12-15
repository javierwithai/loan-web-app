import { env } from '../config/env'
import { PaymentPlansPage } from '../features/payment-plans'
import { QuotePage } from '../features/quotes'
import { Tabs } from '../shared/components/Tabs/Tabs'
import styles from './App.module.css'

// Each screen is a tab for now. How the screens connect is for a later ticket.
const SCREENS = [
  { id: 'plans', label: 'Plans', content: <PaymentPlansPage /> },
  { id: 'quote', label: 'Quote', content: <QuotePage /> },
]

export function App() {
  return (
    <>
      <header className={styles.appHeader}>
        <h1>Loan operator panel</h1>
        <p className={styles.environment}>Environment: {env.appEnv}</p>
      </header>
      <main>
        <Tabs label="Screens" tabs={SCREENS} />
      </main>
    </>
  )
}
