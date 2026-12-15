import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Tabs } from './Tabs'

const tabs = [
  { id: 'one', label: 'One', content: <input aria-label="Typed" /> },
  { id: 'two', label: 'Two', content: <p>Second screen</p> },
  { id: 'three', label: 'Three', content: <p>Third screen</p> },
]

function setup() {
  const user = userEvent.setup()
  render(<Tabs label="Screens" tabs={tabs} />)
  return user
}

describe('Tabs', () => {
  it('shows the first screen and hides the others', () => {
    setup()

    expect(screen.getByRole('tablist', { name: 'Screens' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'One' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel', { name: 'One' })).toBeVisible()
    expect(screen.queryByText('Second screen')).not.toBeVisible()
  })

  it('changes screen on click and keeps what was typed in the one left', async () => {
    const user = setup()
    await user.type(screen.getByLabelText('Typed'), 'kept')

    await user.click(screen.getByRole('tab', { name: 'Two' }))
    expect(screen.getByText('Second screen')).toBeVisible()
    await user.click(screen.getByRole('tab', { name: 'One' }))

    expect(screen.getByLabelText('Typed')).toHaveValue('kept')
  })

  it('moves with the keyboard, wrapping around', async () => {
    const user = setup()
    screen.getByRole('tab', { name: 'One' }).focus()

    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('tab', { name: 'Three' })).toHaveFocus()
    expect(screen.getByRole('tab', { name: 'Three' })).toHaveAttribute('aria-selected', 'true')

    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'One' })).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Two' })).toHaveFocus()

    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('tab', { name: 'One' })).toHaveFocus()

    await user.keyboard('{End}')
    expect(screen.getByRole('tab', { name: 'Three' })).toHaveFocus()

    await user.keyboard('{Home}')
    expect(screen.getByRole('tab', { name: 'One' })).toHaveFocus()
  })

  it('leaves other keys alone', async () => {
    const user = setup()
    screen.getByRole('tab', { name: 'One' }).focus()

    await user.keyboard('a')

    expect(screen.getByRole('tab', { name: 'One' })).toHaveAttribute('aria-selected', 'true')
  })
})
