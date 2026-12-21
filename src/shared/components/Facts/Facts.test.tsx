import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Facts } from './Facts'

describe('Facts', () => {
  it('pairs each name with its value', () => {
    render(
      <Facts>
        <div>
          <dt>Age</dt>
          <dd>29</dd>
        </div>
      </Facts>,
    )

    expect(screen.getByRole('term')).toHaveTextContent('Age')
    expect(screen.getByRole('definition')).toHaveTextContent('29')
  })

  it('takes the layout classes of a screen', () => {
    const { container } = render(<Facts className="totals">content</Facts>)

    expect(container.querySelector('dl')).toHaveClass('totals')
  })
})
