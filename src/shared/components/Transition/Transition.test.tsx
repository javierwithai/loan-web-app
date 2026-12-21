import { act, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { animations, endAnimation } from '../../../test/animations'
import { Transition } from './Transition'

const content = (id: number, text: string) => (
  <Transition id={id}>
    <p>{text}</p>
  </Transition>
)

const wrapper = (text: string) => screen.getByText(text).parentElement!

describe('Transition', () => {
  it('follows what it is given while it names the same thing', () => {
    const { rerender } = render(content(1, 'One'))

    rerender(content(1, 'Still one'))

    expect(screen.getByText('Still one')).toBeInTheDocument()
  })

  it('keeps the old content, out of reach, until it has left', () => {
    animations.held = true
    const { rerender } = render(content(1, 'One'))
    // The end of coming in changes nothing.
    act(() => endAnimation(wrapper('One')))

    rerender(content(2, 'Two'))
    act(() => endAnimation(screen.getByText('One')))

    expect(wrapper('One')).toHaveAttribute('inert')
    expect(screen.queryByText('Two')).not.toBeInTheDocument()

    act(() => endAnimation(wrapper('One')))

    expect(screen.queryByText('One')).not.toBeInTheDocument()
    expect(wrapper('Two')).not.toHaveAttribute('inert')
  })
})
