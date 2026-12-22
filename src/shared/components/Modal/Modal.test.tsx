import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { animations, endAnimation } from '../../../test/animations'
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

  it('has no close button when it asks for confirmation', () => {
    render(
      <Modal title="Sure?" confirmation open onClose={() => {}}>
        <button type="button">Yes</button>
      </Modal>,
    )

    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument()
  })

  it('stays while a confirmation fades out, and then closes', () => {
    animations.held = true
    const confirmation = (open: boolean) => (
      <Modal title="Sure?" confirmation open={open} onClose={() => {}}>
        <p>Text</p>
      </Modal>
    )
    const { rerender } = render(confirmation(true))
    const dialog = screen.getByRole('dialog')

    rerender(confirmation(false))
    expect(dialog).toHaveAttribute('open')

    act(() => endAnimation(dialog))
    expect(dialog).not.toHaveAttribute('open')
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

  const full = (open: boolean, text: string, onClose = () => {}) => (
    <Modal title="Big thing" full open={open} onClose={onClose}>
      <p>{text}</p>
    </Modal>
  )

  it('stays while it fades out, as it was, and then closes', () => {
    animations.held = true
    const { rerender } = render(full(true, 'Before'))
    const dialog = screen.getByRole('dialog')

    // The end of fading in closes nothing.
    act(() => endAnimation(dialog))
    rerender(full(false, 'After'))
    // Neither does the end of an animation of what is inside.
    act(() => endAnimation(screen.getByText('Before')))

    expect(dialog).toHaveAttribute('open')
    expect(dialog).toHaveTextContent('Before')

    act(() => endAnimation(dialog))

    expect(dialog).not.toHaveAttribute('open')
    expect(dialog).toHaveTextContent('After')
  })

  it('asks to close on Escape instead of closing at once', () => {
    const onClose = vi.fn()
    render(full(true, 'Text', onClose))

    const allowed = fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }))

    expect(allowed).toBe(false)
    expect(onClose).toHaveBeenCalled()
  })

  it('leaves Escape to the browser when it is not full', () => {
    render(popup(true))

    expect(fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }))).toBe(true)
  })

  it('can be a narrow full popup', () => {
    render(
      <Modal title="Form" full narrow open onClose={() => {}}>
        <p>Text</p>
      </Modal>,
    )

    expect(screen.getByRole('dialog').className).toMatch(/narrow/)
  })

  it('fades out at its normal size, and asks to close on Escape instead of closing at once', () => {
    animations.held = true
    const onClose = vi.fn()
    const fading = (open: boolean) => (
      <Modal title="Form" fading open={open} onClose={onClose}>
        <p>Text</p>
      </Modal>
    )
    const { rerender } = render(fading(true))
    const dialog = screen.getByRole('dialog')

    expect(fireEvent(dialog, new Event('cancel', { cancelable: true }))).toBe(false)
    expect(onClose).toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()

    rerender(fading(false))
    expect(dialog).toHaveAttribute('open')

    act(() => endAnimation(dialog))
    expect(dialog).not.toHaveAttribute('open')
  })
})
