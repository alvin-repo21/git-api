import type { PublicJobListItem } from '@payezy/contracts'

const CURRENCY_SYMBOL: Record<string, string> = {
  GBP: '£',
  USD: '$',
  EUR: '€',
}

/**
 * Render a salary range like "£60,000 – £80,000 / year". Handles missing
 * min/max (only one side returns that figure with "from" / "up to"), and
 * gracefully omits the period when the data is sparse.
 */
export function formatSalaryRange(
  min: string | null,
  max: string | null,
  currency: string,
  period: PublicJobListItem['salaryPeriod'],
): string | null {
  if (min === null && max === null) return null

  const sym = CURRENCY_SYMBOL[currency] ?? `${currency} `
  const fmt = (raw: string): string => {
    const n = Number.parseFloat(raw)
    if (!Number.isFinite(n)) return raw
    return n.toLocaleString('en-GB', { maximumFractionDigits: 0 })
  }

  let range: string
  if (min !== null && max !== null) range = `${sym}${fmt(min)} – ${sym}${fmt(max)}`
  else if (min !== null) range = `From ${sym}${fmt(min)}`
  else range = `Up to ${sym}${fmt(max!)}`

  if (period) {
    range += ` ${periodSuffix(period)}`
  }
  return range
}

function periodSuffix(p: NonNullable<PublicJobListItem['salaryPeriod']>): string {
  switch (p) {
    case 'ANNUAL':
      return '/ year'
    case 'MONTHLY':
      return '/ month'
    case 'DAILY':
      return '/ day'
    case 'HOURLY':
      return '/ hour'
  }
}
