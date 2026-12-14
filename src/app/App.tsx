import { env } from '../config/env'

export function App() {
  return (
    <main>
      <h1>Affirm Web App</h1>
      <p>Environment: {env.appEnv}</p>
    </main>
  )
}
