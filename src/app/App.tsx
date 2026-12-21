import { useState, type ReactNode } from 'react'
import { env } from '../config/env'
import { PaymentPlansPage } from '../features/payment-plans'
import { PublicPanel } from '../features/public'
import { NavButtons } from '../shared/components/NavButtons/NavButtons'
import styles from './App.module.css'

interface Role {
  readonly id: string
  readonly label: string
  /** Gets a way to switch to another panel, for the panels that offer a link to one. */
  readonly content: (show: (id: string) => void) => ReactNode
}

// The first role is the one shown when the app opens. The customer panel is filled in a later ticket.
const ROLES: readonly Role[] = [
  { id: 'public', label: 'Public', content: (show) => <PublicPanel onGoToCustomer={() => show('customer')} /> },
  { id: 'customer', label: 'Customer', content: () => <p>The customer section is coming soon.</p> },
  { id: 'operator', label: 'Operator', content: () => <PaymentPlansPage /> },
]

export function App() {
  const [activeIndex, setActiveIndex] = useState(0)
  const active = ROLES[activeIndex]
  const show = (id: string) => setActiveIndex(ROLES.findIndex((role) => role.id === id))

  return (
    <>
      <header className={styles.appHeader}>
        <div className={styles.bar}>
          <h1>{active.label} panel</h1>
          <NavButtons label="Panels" items={ROLES} active={active.id} onSelect={show} />
        </div>
        <p className={styles.environment}>Environment: {env.appEnv}</p>
      </header>
      <main>
        {/* Every panel stays mounted, so what the user typed in one is still there when they come back. */}
        {ROLES.map((role) => (
          <section key={role.id} aria-label={`${role.label} panel`} hidden={role.id !== active.id} className={styles.panel}>
            {role.content(show)}
          </section>
        ))}
      </main>
    </>
  )
}
