import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PublicPanel } from './PublicPanel'

describe('PublicPanel', () => {
  it('welcomes the visitor, explains how it works and offers the quote screen to try', async () => {
    render(<PublicPanel onGoToCustomer={vi.fn()} />)

    expect(screen.getByRole('heading', { name: 'Welcome to the loan app' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Here is how it works, simple!' })).toBeInTheDocument()
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(3)
    const tryIt = screen.getByRole('region', { name: 'Try it' })
    expect(within(tryIt).getByRole('heading', { name: 'Get a quote' })).toBeInTheDocument()
    await screen.findByLabelText(/amount/i)
  })

  it('shows the sections in order, ending with the button', () => {
    render(<PublicPanel onGoToCustomer={vi.fn()} />)

    const order = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)
    expect(order).toEqual(['Welcome to the loan app', 'Here is how it works, simple!', 'Try it', 'Get a quote'])
    const button = screen.getByRole('button', { name: 'Go to customer section' })
    expect(screen.getByRole('button', { name: 'See options' }).compareDocumentPosition(button)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
  })

  it('asks to go to the customer section when the button is used', async () => {
    const user = userEvent.setup()
    const onGoToCustomer = vi.fn()
    render(<PublicPanel onGoToCustomer={onGoToCustomer} />)

    await user.click(screen.getByRole('button', { name: 'Go to customer section' }))

    expect(onGoToCustomer).toHaveBeenCalledOnce()
  })
})
