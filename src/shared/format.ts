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

export function parseWhole(text: string): number | undefined {
  return /^-?\d{1,12}$/.test(text.trim()) ? Number(text) : undefined
}

/**
 * Reads a number with up to two decimals as an integer number of hundredths
 * (dollars to cents, percent to basis points) without floating point rounding.
 * The sign is kept: whether a value is allowed is for the backend to say.
 */
export function parseHundredths(text: string): number | undefined {
  const match = /^(-?)(\d{1,12})(?:\.(\d{1,2}))?$/.exec(text.trim())
  if (!match) {
    return undefined
  }
  const [, sign, whole, fraction = ''] = match
  const hundredths = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  return sign ? -hundredths : hundredths
}

const longDate = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})

/** Shows a `yyyy-mm-dd` date as the backend's sentences do, such as "April 30, 2026". Same day in every time zone. */
export function formatDate(isoDate: string): string {
  return longDate.format(new Date(`${isoDate}T00:00:00Z`))
}
