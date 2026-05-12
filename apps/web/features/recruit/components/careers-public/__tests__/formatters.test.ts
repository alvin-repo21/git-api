/**
 * PE-263 — Unit tests: salary range formatter.
 */
import { describe, expect, it } from 'vitest'

import { formatSalaryRange } from '../formatters'

describe('formatSalaryRange', () => {
  it('returns null when both bounds are null', () => {
    expect(formatSalaryRange(null, null, 'GBP', 'ANNUAL')).toBeNull()
  })

  it('renders a range with both bounds and currency symbol', () => {
    expect(formatSalaryRange('60000', '80000', 'GBP', 'ANNUAL')).toBe(
      '£60,000 – £80,000 / year',
    )
  })

  it('renders "From" when only min is set', () => {
    expect(formatSalaryRange('45000', null, 'GBP', 'ANNUAL')).toBe('From £45,000 / year')
  })

  it('renders "Up to" when only max is set', () => {
    expect(formatSalaryRange(null, '90000', 'GBP', 'ANNUAL')).toBe('Up to £90,000 / year')
  })

  it('omits the period suffix when salaryPeriod is null', () => {
    expect(formatSalaryRange('45000', '60000', 'GBP', null)).toBe('£45,000 – £60,000')
  })

  it('uses USD / EUR symbols from the lookup', () => {
    expect(formatSalaryRange('100000', '150000', 'USD', 'ANNUAL')).toBe(
      '$100,000 – $150,000 / year',
    )
    expect(formatSalaryRange('50000', '70000', 'EUR', 'MONTHLY')).toBe(
      '€50,000 – €70,000 / month',
    )
  })

  it('falls back to the currency code prefix for unknown currencies', () => {
    expect(formatSalaryRange('1000', '2000', 'JPY', 'ANNUAL')).toBe(
      'JPY 1,000 – JPY 2,000 / year',
    )
  })

  it('round-trips decimal numerics by formatting integers without fractions', () => {
    expect(formatSalaryRange('60000.0000', '80000.0000', 'GBP', 'ANNUAL')).toBe(
      '£60,000 – £80,000 / year',
    )
  })
})
