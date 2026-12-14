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
})
