import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from './App'

describe('App', () => {
  it('shows the app name and current environment', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Affirm Web App' })).toBeInTheDocument()
    expect(screen.getByText('Environment: test')).toBeInTheDocument()
  })
})
