import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Card } from './Card'

describe('Card', () => {
  it('is a section named by its title', () => {
    render(<Card title="Plans">content</Card>)

    expect(screen.getByRole('region', { name: 'Plans' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Plans')
  })

  it('can make its title stand out', () => {
    render(<Card title="Result" prominent>content</Card>)

    expect(screen.getByRole('region', { name: 'Result' })).toBeInTheDocument()
  })

  it('can hold an action next to its title', () => {
    render(<Card title="Plans" action={<button type="button">New plan</button>}>content</Card>)

    const heading = screen.getByRole('heading', { level: 2 })
    expect(heading.parentElement).toContainElement(screen.getByRole('button', { name: 'New plan' }))
    expect(heading).toHaveTextContent(/^Plans$/)
  })
})
