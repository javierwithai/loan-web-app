import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from './App'

describe('App', () => {
  it('shows the panel name and current environment', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Affirm operator panel' })).toBeInTheDocument()
    expect(screen.getByText('Environment: test')).toBeInTheDocument()
  })
})
