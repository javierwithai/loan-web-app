import { describe, expect, it } from 'vitest'
import { formatApr, formatCents, parseHundredths, parseWhole } from './format'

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
    ['-1.5', -150],
  ])('reads %j as %i hundredths', (text, expected) => {
    expect(parseHundredths(text)).toBe(expected)
  })

  it.each(['', 'abc', '1,000', '1.234', '1e3', '--1'])('rejects %j', (text) => {
    expect(parseHundredths(text)).toBeUndefined()
  })

  it('reads whole numbers only', () => {
    expect(parseWhole(' 12 ')).toBe(12)
    expect(parseWhole('-1')).toBe(-1)
    expect(parseWhole('1.5')).toBeUndefined()
    expect(parseWhole('abc')).toBeUndefined()
  })
})
