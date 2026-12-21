import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { NavButtons } from './NavButtons'

const items = [
  { id: 'a', label: 'First' },
  { id: 'b', label: 'Second' },
]

describe('NavButtons', () => {
  it('marks only the active item as the current page', () => {
    render(<NavButtons label="Panels" items={items} active="b" onSelect={vi.fn()} />)

    expect(screen.getByRole('navigation', { name: 'Panels' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Second' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: 'First' })).not.toHaveAttribute('aria-current')
  })

  it('tells which item was chosen, also with the keyboard', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<NavButtons label="Panels" items={items} active="a" onSelect={onSelect} />)

    await user.click(screen.getByRole('button', { name: 'Second' }))
    await user.tab({ shift: true })
    await user.keyboard('{Enter}')

    expect(onSelect).toHaveBeenNthCalledWith(1, 'b')
    expect(onSelect).toHaveBeenNthCalledWith(2, 'a')
  })
})
