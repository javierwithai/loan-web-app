import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Modal } from './Modal'

// Escape, the focus trap and focus return are the browser's own; the end-to-end tests check them.
const popup = (open: boolean, onClose = () => {}) => (
  <Modal title="New thing" open={open} onClose={onClose}>
    <label>
      Name <input />
    </label>
  </Modal>
)

describe('Modal', () => {
  it('is not shown until it is opened', () => {
    render(popup(false))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opens as a dialog named by its title', () => {
    render(popup(true))

    expect(screen.getByRole('dialog', { name: 'New thing' })).toBeInTheDocument()
  })

  it('asks to close with its button', async () => {
    const onClose = vi.fn()
    render(popup(true, onClose))

    await userEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(onClose).toHaveBeenCalled()
  })

  it('reports when the browser closes it, as Escape does', () => {
    const onClose = vi.fn()
    render(popup(true, onClose))

    screen.getByRole<HTMLDialogElement>('dialog').close()

    expect(onClose).toHaveBeenCalled()
  })

  it('keeps what was typed while closed', async () => {
    const { rerender } = render(popup(true))
    await userEvent.type(screen.getByLabelText('Name'), 'abc')

    rerender(popup(false))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    rerender(popup(true))

    expect(screen.getByLabelText('Name')).toHaveValue('abc')
  })
})
