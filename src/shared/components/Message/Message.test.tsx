import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Message } from './Message'

describe('Message', () => {
  it('can be announced', () => {
    render(
      <Message tone="error" role="alert">
        It failed.
      </Message>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('It failed.')
  })

  it('shows information', () => {
    render(<Message tone="info">Heads up.</Message>)

    expect(screen.getByText('Heads up.')).toBeInTheDocument()
  })
})
