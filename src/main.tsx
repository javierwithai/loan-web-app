import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './shared/styles/theme.css'
import './shared/styles/base.css'
import { App } from './app/App'
import { enableMocking } from './app/enableMocking'
import { env } from './config/env'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Missing #root element')
}

await enableMocking(env.enableMocks)

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
