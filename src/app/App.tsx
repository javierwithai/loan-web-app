import { env } from '../config/env'
import { PaymentPlansPage } from '../features/payment-plans'
import styles from './App.module.css'

export function App() {
  return (
    <>
      <header className={styles.appHeader}>
        <h1>Affirm operator panel</h1>
        <p className={styles.environment}>Environment: {env.appEnv}</p>
      </header>
      <main>
        <PaymentPlansPage />
      </main>
    </>
  )
}
