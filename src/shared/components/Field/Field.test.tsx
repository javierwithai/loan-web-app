import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { errorId } from './errorId'
import { Field } from './Field'

describe('Field', () => {
  it('labels its control and shows the error it is described by', () => {
    render(
      <Field controlId="name" label="Name" error="Required.">
        <input id="name" aria-describedby={errorId('name')} />
      </Field>,
    )

    expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Required.')
  })

  it('keeps room for the error, with or without one', () => {
    const field = (error?: string) => (
      <Field controlId="name" label="Name" error={error} reserveError>
        <input id="name" aria-describedby={error ? errorId('name') : undefined} />
      </Field>
    )
    const { container, rerender } = render(field())
    const slot = container.querySelector('input')!.parentElement!.lastElementChild!
    expect(slot).toBeEmptyDOMElement()

    rerender(field('Required.'))

    expect(slot).toHaveTextContent('Required.')
    expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Required.')
  })
})
