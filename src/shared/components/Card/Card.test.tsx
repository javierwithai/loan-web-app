import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Card } from './Card'

describe('Card', () => {
  it('is a section named by its title', () => {
    render(<Card title="Plans">content</Card>)

    const region = screen.getByRole('region', { name: 'Plans' })
    expect(region).not.toHaveAttribute('aria-live')
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Plans')
  })

  it('announces changes and uses a lower heading for an insight', () => {
    render(
      <Card title="Advice" variant="insight" live>
        content
      </Card>,
    )

    expect(screen.getByRole('region', { name: 'Advice' })).toHaveAttribute('aria-live', 'polite')
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Advice')
  })
})
