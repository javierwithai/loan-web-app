import { describe, expect, it } from 'vitest'
import { formatApr, formatCents, parseHundredths } from './format'

describe('format', () => {
  it('formats cents and basis points', () => {
    expect(formatCents(100000)).toBe('$1,000.00')
    expect(formatApr(1500)).toBe('15.00%')
  })

  it.each([
    ['50', 5000],
    ['0.29', 29],
    ['19.9', 1990],
    [' 0 ', 0],
  ])('reads %j as %i hundredths', (text, expected) => {
    expect(parseHundredths(text)).toBe(expected)
  })

  it.each(['', 'abc', '-1', '1,000', '1.234', '1e3'])('rejects %j', (text) => {
    expect(parseHundredths(text)).toBeUndefined()
  })
})
