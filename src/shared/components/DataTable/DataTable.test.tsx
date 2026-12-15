import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DataTable } from './DataTable'

describe('DataTable', () => {
  it('is a table with its caption, header and rows', () => {
    render(
      <DataTable>
        <caption>Schedule</caption>
        <thead>
          <tr>
            <th scope="col">Payment</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">1</th>
          </tr>
        </tbody>
      </DataTable>,
    )

    expect(screen.getByRole('table', { name: 'Schedule' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Payment' })).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: '1' })).toBeInTheDocument()
  })
})
