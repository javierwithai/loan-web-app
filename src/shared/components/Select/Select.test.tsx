import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Select } from './Select'

const options = [
  { value: 'a', label: 'Ana' },
  { value: 'b', label: 'Beto' },
  { value: 'c', label: 'Carla' },
]

function setup(value?: string, onChange = vi.fn()) {
  render(
    <>
      <label htmlFor="who">Who</label>
      <Select id="who" options={options} value={value} placeholder="Nobody" onChange={onChange} />
      <button type="button">Elsewhere</button>
    </>,
  )
  return { user: userEvent.setup(), onChange, box: screen.getByRole('combobox', { name: 'Who' }) }
}

const list = () => screen.getByRole('listbox', { hidden: true })

describe('Select', () => {
  it('shows the option chosen, or the placeholder, and keeps the list closed', () => {
    const { box } = setup('b')

    expect(box).toHaveTextContent('Beto')
    expect(box).toHaveAttribute('aria-expanded', 'false')
    expect(list()).not.toBeVisible()
  })

  it('shows the placeholder when nothing is chosen', () => {
    expect(setup().box).toHaveTextContent('Nobody')
  })

  it('opens with a click, marks the chosen option, and chooses another with a click', async () => {
    const { user, box, onChange } = setup('b')

    await user.click(box)

    expect(box).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('option', { name: 'Beto' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('option', { name: 'Ana' })).toHaveAttribute('aria-selected', 'false')

    await user.click(screen.getByRole('option', { name: 'Carla' }))

    expect(onChange).toHaveBeenCalledWith('c')
    expect(box).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes with a second click on it, and when the focus leaves', async () => {
    const { user, box } = setup('a')

    await user.click(box)
    await user.click(box)
    expect(box).toHaveAttribute('aria-expanded', 'false')

    await user.click(box)
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }))
    expect(box).toHaveAttribute('aria-expanded', 'false')
  })

  it('follows the pointer with the highlighted option', async () => {
    const { user, box } = setup('a')
    await user.click(box)

    await user.hover(screen.getByRole('option', { name: 'Carla' }))

    expect(box).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Carla' }).id)
  })

  it('works with the keyboard: arrows, Home, End, Enter and Space', async () => {
    const { user, box, onChange } = setup('a')
    box.focus()

    await user.keyboard('{ArrowDown}')
    expect(box).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(box).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Carla' }).id)
    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}')
    expect(box).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Ana' }).id)
    await user.keyboard('{End}')
    expect(box).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Carla' }).id)
    await user.keyboard('{Home}{Enter}')

    expect(onChange).toHaveBeenLastCalledWith('a')
    expect(box).toHaveAttribute('aria-expanded', 'false')

    await user.keyboard('{ArrowUp}{ArrowDown} ')
    expect(onChange).toHaveBeenLastCalledWith('b')
  })

  it('closes with Escape without choosing, and ignores other keys', async () => {
    const { user, box, onChange } = setup('a')
    box.focus()

    await user.keyboard('{Escape}')
    expect(box).toHaveAttribute('aria-expanded', 'false')
    await user.keyboard('x{ArrowDown}x{Escape}')

    expect(box).toHaveAttribute('aria-expanded', 'false')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('can be disabled', async () => {
    render(<Select id="off" options={[]} placeholder="Empty" disabled onChange={vi.fn()} />)

    expect(screen.getByRole('combobox')).toBeDisabled()
  })
})
