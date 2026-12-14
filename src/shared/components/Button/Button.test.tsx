import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('does not submit forms unless asked to', () => {
    render(<Button variant="destructive">Remove</Button>)

    expect(screen.getByRole('button', { name: 'Remove' })).toHaveAttribute('type', 'button')
  })

  it('can submit a form', () => {
    render(
      <Button variant="primary" type="submit">
        Save
      </Button>,
    )

    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'submit')
  })
})
