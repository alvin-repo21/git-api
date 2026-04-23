import { describe, it, expect } from 'vitest';
import { STATUS_CONFIG, formatSalaryWithPeriod, formatOfferDate, relativeTime } from '../offerUtils';

describe('STATUS_CONFIG', () => {
  const expectedKeys = ['draft', 'pending_approval', 'approved', 'sent', 'accepted', 'declined', 'withdrawn', 'expired'];

  it.each(expectedKeys)('has an entry for %s', (key) => {
    expect(STATUS_CONFIG).toHaveProperty(key);
  });

  it('each entry has label, dot, bg, and color', () => {
    for (const cfg of Object.values(STATUS_CONFIG)) {
      expect(cfg).toHaveProperty('label');
      expect(cfg).toHaveProperty('dot');
      expect(cfg).toHaveProperty('bg');
      expect(cfg).toHaveProperty('color');
    }
  });
});

describe('formatSalaryWithPeriod', () => {
  it('formats GBP annual salary with £ symbol', () => {
    expect(formatSalaryWithPeriod('35000', 'GBP', 'annual')).toBe('£35,000 / yr');
  });

  it('formats GBP monthly salary', () => {
    expect(formatSalaryWithPeriod('3000', 'GBP', 'monthly')).toBe('£3,000 / mo');
  });

  it('formats GBP hourly salary', () => {
    expect(formatSalaryWithPeriod('15', 'GBP', 'hourly')).toBe('£15 / hr');
  });

  it('formats USD salary with $ symbol', () => {
    expect(formatSalaryWithPeriod('50000', 'USD', 'annual')).toBe('$50,000 / yr');
  });

  it('formats EUR salary with € symbol', () => {
    expect(formatSalaryWithPeriod('40000', 'EUR', 'annual')).toBe('€40,000 / yr');
  });

  it('falls back to currency code for unknown currencies', () => {
    const result = formatSalaryWithPeriod('25000', 'CAD', 'annual');
    expect(result).toContain('CAD');
  });

  it('omits period label when period is null', () => {
    const result = formatSalaryWithPeriod('35000', 'GBP', null);
    expect(result).toBe('£35,000');
  });

  it('omits period label when period is undefined', () => {
    const result = formatSalaryWithPeriod('35000', 'GBP', undefined);
    expect(result).toBe('£35,000');
  });
});

describe('formatOfferDate', () => {
  it('formats a valid ISO date string', () => {
    expect(formatOfferDate('2025-06-15T00:00:00.000Z')).toMatch(/15 Jun 2025/);
  });

  it('returns — for null', () => {
    expect(formatOfferDate(null)).toBe('—');
  });

  it('returns — for undefined', () => {
    expect(formatOfferDate(undefined)).toBe('—');
  });
});

describe('relativeTime', () => {
  it('returns a non-empty string for a recent date', () => {
    const recent = new Date(Date.now() - 60_000).toISOString();
    expect(relativeTime(recent)).toBeTruthy();
  });

  it('returns empty string for null', () => {
    expect(relativeTime(null)).toBe('');
  });

  it('returns empty string for undefined', () => {
    expect(relativeTime(undefined)).toBe('');
  });

  it('includes "ago" for a past date', () => {
    const past = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
    expect(relativeTime(past)).toMatch(/ago/);
  });
});
