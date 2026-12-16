import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { OptionCard } from './OptionCard'

describe('OptionCard', () => {
  it('shows the title as a heading, the details and the action', () => {
    render(
      <OptionCard title="Pay in 4" action={<button>Select</button>}>
        <p>Details</p>
      </OptionCard>,
    )

    expect(screen.getByRole('article')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Pay in 4' })).toBeInTheDocument()
    expect(screen.getByText('Details')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Select' })).toBeInTheDocument()
  })
})
