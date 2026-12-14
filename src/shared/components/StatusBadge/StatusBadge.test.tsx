import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StatusBadge } from './StatusBadge'

describe('StatusBadge', () => {
  it.each([
    [true, 'Active'],
    [false, 'Retired'],
  ])('names the state when active is %s', (active, text) => {
    render(<StatusBadge active={active} />)

    expect(screen.getByText(text)).toBeInTheDocument()
  })
})
