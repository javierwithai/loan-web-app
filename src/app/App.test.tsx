import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { App } from './App'

describe('App', () => {
  it('opens on the public panel and shows the current environment', async () => {
    render(<App />)

    expect(screen.getByRole('heading', { level: 1, name: 'Public panel' })).toBeInTheDocument()
    expect(screen.getByText('Environment: test')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Get a quote' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Public' })).toHaveAttribute('aria-current', 'page')
    await screen.findByRole('table', { hidden: true, name: 'Payment plans' })
  })

  it('has a button for each role and no tabs', () => {
    render(<App />)

    const nav = screen.getByRole('navigation', { name: 'Panels' })
    expect(nav).toHaveTextContent('PublicCustomerOperator')
    expect(screen.queryByRole('tab')).not.toBeInTheDocument()
  })

  it('shows the panel of the role chosen, named in the title', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Operator' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Operator panel' })).toBeInTheDocument()
    expect(await screen.findByRole('table')).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'Get a quote' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Operator' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: 'Public' })).not.toHaveAttribute('aria-current')

    await user.click(screen.getByRole('button', { name: 'Customer' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Customer panel' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: /^Welcome, / })).toBeVisible()
  })

  it('switches to the customer panel from the button at the end of the public panel', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Go to customer section' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Customer panel' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Customer' })).toHaveAttribute('aria-current', 'page')
  })

  it('keeps what was typed in a panel when the user comes back to it', async () => {
    const user = userEvent.setup()
    render(<App />)
    const amount = screen.getByLabelText(/amount/i)
    await user.type(amount, '42')

    await user.click(screen.getByRole('button', { name: 'Customer' }))
    await user.click(screen.getByRole('button', { name: 'Public' }))

    expect(screen.getByLabelText(/amount/i)).toHaveValue('42')
  })
})
