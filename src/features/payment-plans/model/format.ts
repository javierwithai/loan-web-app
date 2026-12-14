const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function formatCents(cents: number): string {
  return dollars.format(cents / 100)
}

export function formatApr(basisPoints: number): string {
  return `${(basisPoints / 100).toFixed(2)}%`
}

export const FREQUENCY_LABELS = {
  BIWEEKLY: 'Every 2 weeks',
  MONTHLY: 'Monthly',
} as const

/**
 * Reads a number with up to two decimals as an integer number of hundredths
 * (dollars to cents, percent to basis points) without floating point rounding.
 */
export function parseHundredths(text: string): number | undefined {
  const match = /^(\d{1,12})(?:\.(\d{1,2}))?$/.exec(text.trim())
  if (!match) {
    return undefined
  }
  const [, whole, fraction = ''] = match
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
}
