import { useState, type ReactNode } from 'react'
import { env } from '../config/env'
import { PaymentPlansPage } from '../features/payment-plans'
import { QuotePage } from '../features/quotes'
import { NavButtons } from '../shared/components/NavButtons/NavButtons'
import styles from './App.module.css'

interface Role {
  readonly id: string
  readonly label: string
  readonly content: ReactNode
}

// The first role is the one shown when the app opens. The customer panel is filled in a later ticket.
const ROLES: readonly Role[] = [
  { id: 'public', label: 'Public', content: <QuotePage /> },
  { id: 'customer', label: 'Customer', content: <p>The customer section is coming soon.</p> },
  { id: 'operator', label: 'Operator', content: <PaymentPlansPage /> },
]

export function App() {
  const [activeIndex, setActiveIndex] = useState(0)
  const active = ROLES[activeIndex]

  return (
    <>
      <header className={styles.appHeader}>
        <div className={styles.bar}>
          <h1>{active.label} panel</h1>
          <NavButtons label="Panels" items={ROLES} active={active.id} onSelect={(id) => setActiveIndex(ROLES.findIndex((role) => role.id === id))} />
        </div>
        <p className={styles.environment}>Environment: {env.appEnv}</p>
      </header>
      <main>
        {/* Every panel stays mounted, so what the user typed in one is still there when they come back. */}
        {ROLES.map((role) => (
          <section key={role.id} aria-label={`${role.label} panel`} hidden={role.id !== active.id} className={styles.panel}>
            {role.content}
          </section>
        ))}
      </main>
    </>
  )
}
