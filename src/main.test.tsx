import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

describe('main', () => {
  beforeEach(() => {
    vi.resetModules()
    document.body.innerHTML = ''
  })

  it('renders the app into #root', async () => {
    document.body.innerHTML = '<div id="root"></div>'

    await import('./main')

    expect(await screen.findByRole('heading', { name: 'Affirm operator panel' })).toBeInTheDocument()
  })

  it('fails when #root is missing', async () => {
    await expect(import('./main')).rejects.toThrow('Missing #root element')
  })
})
