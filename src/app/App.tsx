import { env } from '../config/env'
import { PaymentPlansPage } from '../features/payment-plans'

export function App() {
  return (
    <main>
      <h1>Affirm operator panel</h1>
      <p>Environment: {env.appEnv}</p>
      <PaymentPlansPage />
    </main>
  )
}
