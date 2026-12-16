import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { App } from './App'

describe('App', () => {
  it('shows the panel name and current environment', async () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Loan operator panel' })).toBeInTheDocument()
    expect(screen.getByText('Environment: test')).toBeInTheDocument()
    await screen.findByRole('table')
  })

  it('has a screen for the plans and one for quotes, as tabs', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('table')

    expect(screen.getByRole('tab', { name: 'Plans' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.queryByRole('heading', { name: 'Get a quote' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Quote' }))

    expect(screen.getByRole('heading', { name: 'Get a quote' })).toBeVisible()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })
})
