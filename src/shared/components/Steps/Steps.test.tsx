import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Steps } from './Steps'

describe('Steps', () => {
  it('lists the steps, marking the ones done and the current one', () => {
    render(<Steps steps={['One', 'Two', 'Three']} current={1} />)

    const [done, current, pending] = screen.getAllByRole('listitem')
    expect(done).toHaveTextContent('1One (done)')
    expect(done).not.toHaveAttribute('aria-current')
    expect(current).toHaveAttribute('aria-current', 'step')
    expect(pending).toHaveTextContent(/^3Three$/)
    expect(pending).not.toHaveAttribute('aria-current')
  })
})
