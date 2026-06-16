/**
 * PE-70 — Unit tests: create-offer Zod schema
 *
 * Pure data tests — no DOM, no rendering.
 * Covers every validation rule in create-offer.schema.ts.
 */
import { describe, it, expect } from 'vitest';
import { createOfferSchema } from '../create-offer.schema';

// ── Minimal valid payload ─────────────────────────────────────────────────────

// Build a date 30 days in the future in DD/MM/YYYY format
function futureDateDDMMYYYY(daysAhead = 30): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

const VALID = {
  applicationId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  jobTitleOffered: 'Senior HR Advisor',
  salary: '45000',
  currency: 'GBP',
  salaryPeriod: 'ANNUAL' as const,
  employmentType: 'PERMANENT' as const,
  offerType: 'FULL_TIME' as const,
  startDate: futureDateDDMMYYYY(),
  hoursPerWeek: 37.5,
  probationMonths: 3,
  noticeEmployer: '1 month',
  noticeEmployee: '1 month',
  annualLeaveDays: 28,
  employerPensionPct: 3,
  employeePensionPct: 5,
};

function fieldErrors(data: unknown) {
  const result = createOfferSchema.safeParse(data);
  if (result.success) return {};
  return result.error.flatten().fieldErrors;
}

// ── applicationId ─────────────────────────────────────────────────────────────

describe('applicationId', () => {
  it('passes with a valid UUID', () => {
    expect(createOfferSchema.safeParse(VALID).success).toBe(true);
  });

  it('fails when applicationId is not a UUID', () => {
    const errors = fieldErrors({ ...VALID, applicationId: 'not-a-uuid' });
    expect(errors.applicationId).toBeDefined();
  });

  it('fails when applicationId is missing', () => {
    const { applicationId: _a, ...rest } = VALID;
    expect(createOfferSchema.safeParse(rest).success).toBe(false);
  });
});

// ── jobTitleOffered ───────────────────────────────────────────────────────────

describe('jobTitleOffered', () => {
  it('passes with a non-empty title', () => {
    expect(createOfferSchema.safeParse({ ...VALID, jobTitleOffered: 'Engineer' }).success).toBe(true);
  });

  it('fails when jobTitleOffered is empty', () => {
    const errors = fieldErrors({ ...VALID, jobTitleOffered: '' });
    expect(errors.jobTitleOffered).toBeDefined();
  });

  it('fails when jobTitleOffered exceeds 200 characters', () => {
    const errors = fieldErrors({ ...VALID, jobTitleOffered: 'A'.repeat(201) });
    expect(errors.jobTitleOffered).toBeDefined();
  });

  it('passes with exactly 200 characters', () => {
    expect(createOfferSchema.safeParse({ ...VALID, jobTitleOffered: 'A'.repeat(200) }).success).toBe(true);
  });
});

// ── salary ────────────────────────────────────────────────────────────────────

describe('salary', () => {
  it('passes with a whole number string', () => {
    expect(createOfferSchema.safeParse({ ...VALID, salary: '45000' }).success).toBe(true);
  });

  it('passes with up to 4 decimal places', () => {
    expect(createOfferSchema.safeParse({ ...VALID, salary: '45000.1234' }).success).toBe(true);
  });

  it('fails with more than 4 decimal places', () => {
    const errors = fieldErrors({ ...VALID, salary: '45000.12345' });
    expect(errors.salary).toBeDefined();
  });

  it('fails with non-numeric string', () => {
    const errors = fieldErrors({ ...VALID, salary: 'abc' });
    expect(errors.salary).toBeDefined();
  });

  it('fails when salary is empty', () => {
    const errors = fieldErrors({ ...VALID, salary: '' });
    expect(errors.salary).toBeDefined();
  });
});

// ── salaryPeriod ──────────────────────────────────────────────────────────────

describe('salaryPeriod', () => {
  const periods = ['ANNUAL', 'MONTHLY', 'DAILY', 'HOURLY'] as const;

  periods.forEach((p) => {
    it(`accepts "${p}"`, () => {
      expect(createOfferSchema.safeParse({ ...VALID, salaryPeriod: p }).success).toBe(true);
    });
  });

  it('rejects an unknown period', () => {
    expect(createOfferSchema.safeParse({ ...VALID, salaryPeriod: 'WEEKLY' }).success).toBe(false);
  });

  // PE-359 follow-up: the period is no longer auto-defaulted to ANNUAL — it is a
  // required field, so an omitted period is a validation error.
  it('is required', () => {
    const { salaryPeriod: _s, ...rest } = VALID;
    const errors = fieldErrors(rest);
    expect(errors.salaryPeriod).toBeDefined();
  });
});

// ── employmentType ────────────────────────────────────────────────────────────

describe('employmentType', () => {
  const types = ['PERMANENT', 'FIXED_TERM', 'CONTRACT'] as const;

  types.forEach((t) => {
    it(`accepts "${t}"`, () => {
      expect(createOfferSchema.safeParse({ ...VALID, employmentType: t }).success).toBe(true);
    });
  });

  it('rejects an unknown employment type', () => {
    expect(createOfferSchema.safeParse({ ...VALID, employmentType: 'FREELANCE' }).success).toBe(false);
  });
});

// ── offerType ─────────────────────────────────────────────────────────────────

describe('offerType', () => {
  it('accepts FULL_TIME', () => {
    expect(createOfferSchema.safeParse({ ...VALID, offerType: 'FULL_TIME' }).success).toBe(true);
  });

  it('accepts PART_TIME', () => {
    expect(createOfferSchema.safeParse({ ...VALID, offerType: 'PART_TIME' }).success).toBe(true);
  });

  it('rejects unknown offer type', () => {
    expect(createOfferSchema.safeParse({ ...VALID, offerType: 'CASUAL' }).success).toBe(false);
  });
});

// ── startDate ─────────────────────────────────────────────────────────────────

describe('startDate', () => {
  it('passes with a future date in DD/MM/YYYY format', () => {
    expect(createOfferSchema.safeParse({ ...VALID, startDate: futureDateDDMMYYYY(10) }).success).toBe(true);
  });

  it('fails with YYYY-MM-DD format', () => {
    const errors = fieldErrors({ ...VALID, startDate: '2027-09-01' });
    expect(errors.startDate).toBeDefined();
  });

  it('fails with an incomplete date', () => {
    const errors = fieldErrors({ ...VALID, startDate: '01/09' });
    expect(errors.startDate).toBeDefined();
  });

  it('fails with a past date', () => {
    const errors = fieldErrors({ ...VALID, startDate: '01/01/2000' });
    expect(errors.startDate).toBeDefined();
  });
});

// ── hoursPerWeek ──────────────────────────────────────────────────────────────

describe('hoursPerWeek', () => {
  it('passes with 37.5 (default)', () => {
    expect(createOfferSchema.safeParse({ ...VALID, hoursPerWeek: 37.5 }).success).toBe(true);
  });

  it('passes with 168 (maximum)', () => {
    expect(createOfferSchema.safeParse({ ...VALID, hoursPerWeek: 168 }).success).toBe(true);
  });

  it('fails when hoursPerWeek is 0', () => {
    expect(createOfferSchema.safeParse({ ...VALID, hoursPerWeek: 0 }).success).toBe(false);
  });

  it('fails when hoursPerWeek exceeds 168', () => {
    expect(createOfferSchema.safeParse({ ...VALID, hoursPerWeek: 169 }).success).toBe(false);
  });

  it('defaults to 37.5 when omitted', () => {
    const { hoursPerWeek: _h, ...rest } = VALID;
    const result = createOfferSchema.safeParse(rest);
    if (result.success) expect(result.data.hoursPerWeek).toBe(37.5);
  });
});

// ── probationMonths ───────────────────────────────────────────────────────────

describe('probationMonths', () => {
  it('passes with 0 (no probation)', () => {
    expect(createOfferSchema.safeParse({ ...VALID, probationMonths: 0 }).success).toBe(true);
  });

  it('passes with 24 (maximum)', () => {
    expect(createOfferSchema.safeParse({ ...VALID, probationMonths: 24 }).success).toBe(true);
  });

  it('fails when probationMonths is negative', () => {
    expect(createOfferSchema.safeParse({ ...VALID, probationMonths: -1 }).success).toBe(false);
  });

  it('fails when probationMonths exceeds 24', () => {
    expect(createOfferSchema.safeParse({ ...VALID, probationMonths: 25 }).success).toBe(false);
  });
});

// ── annualLeaveDays — BR-015 ──────────────────────────────────────────────────

describe('annualLeaveDays (BR-015)', () => {
  it('passes with exactly 28 days (UK minimum)', () => {
    expect(createOfferSchema.safeParse({ ...VALID, annualLeaveDays: 28 }).success).toBe(true);
  });

  it('passes with 30 days', () => {
    expect(createOfferSchema.safeParse({ ...VALID, annualLeaveDays: 30 }).success).toBe(true);
  });

  it('fails with 27 days — below UK minimum', () => {
    const errors = fieldErrors({ ...VALID, annualLeaveDays: 27 });
    expect(errors.annualLeaveDays).toContain('Minimum 28 days (UK Working Time Regulations 1998)');
  });

  it('fails with 0 days', () => {
    expect(createOfferSchema.safeParse({ ...VALID, annualLeaveDays: 0 }).success).toBe(false);
  });

  it('fails with negative leave days', () => {
    expect(createOfferSchema.safeParse({ ...VALID, annualLeaveDays: -5 }).success).toBe(false);
  });

  it('coerces a string "28" to number 28', () => {
    const result = createOfferSchema.safeParse({ ...VALID, annualLeaveDays: '28' });
    if (result.success) expect(result.data.annualLeaveDays).toBe(28);
    else expect(result.success).toBe(true);
  });
});

// ── pension — BR-016 (no min block at schema level) ───────────────────────────

describe('employerPensionPct (BR-016 — warnings only, no schema block)', () => {
  it('passes with 3% (at minimum)', () => {
    expect(createOfferSchema.safeParse({ ...VALID, employerPensionPct: 3 }).success).toBe(true);
  });

  it('passes with 2% — schema does NOT block (service/UI warn only)', () => {
    expect(createOfferSchema.safeParse({ ...VALID, employerPensionPct: 2 }).success).toBe(true);
  });

  it('passes with 0%', () => {
    expect(createOfferSchema.safeParse({ ...VALID, employerPensionPct: 0 }).success).toBe(true);
  });

  it('fails when exceeds 100%', () => {
    expect(createOfferSchema.safeParse({ ...VALID, employerPensionPct: 101 }).success).toBe(false);
  });

  it('fails when negative', () => {
    expect(createOfferSchema.safeParse({ ...VALID, employerPensionPct: -1 }).success).toBe(false);
  });
});

describe('employeePensionPct (BR-016 — warnings only, no schema block)', () => {
  it('passes with 5% (at minimum)', () => {
    expect(createOfferSchema.safeParse({ ...VALID, employeePensionPct: 5 }).success).toBe(true);
  });

  it('passes with 4% — schema does NOT block (service/UI warn only)', () => {
    expect(createOfferSchema.safeParse({ ...VALID, employeePensionPct: 4 }).success).toBe(true);
  });

  it('passes with 0%', () => {
    expect(createOfferSchema.safeParse({ ...VALID, employeePensionPct: 0 }).success).toBe(true);
  });

  it('fails when exceeds 100%', () => {
    expect(createOfferSchema.safeParse({ ...VALID, employeePensionPct: 101 }).success).toBe(false);
  });
});

// ── optional fields ───────────────────────────────────────────────────────────

describe('optional fields', () => {
  it('passes with bonusAmount as a valid monetary string', () => {
    expect(createOfferSchema.safeParse({ ...VALID, bonusAmount: '5000.00' }).success).toBe(true);
  });

  it('passes with bonusAmount as empty string', () => {
    expect(createOfferSchema.safeParse({ ...VALID, bonusAmount: '' }).success).toBe(true);
  });

  it('fails with bonusAmount containing non-numeric chars', () => {
    const errors = fieldErrors({ ...VALID, bonusAmount: '5k' });
    expect(errors.bonusAmount).toBeDefined();
  });

  it('passes with notes within 2000 characters', () => {
    expect(createOfferSchema.safeParse({ ...VALID, notes: 'Note'.repeat(100) }).success).toBe(true);
  });

  it('fails with notes exceeding 2000 characters', () => {
    const errors = fieldErrors({ ...VALID, notes: 'A'.repeat(2001) });
    expect(errors.notes).toBeDefined();
  });

  it('accepts valid workModel values', () => {
    for (const m of ['ON_SITE', 'HYBRID', 'REMOTE'] as const) {
      expect(createOfferSchema.safeParse({ ...VALID, workModel: m }).success).toBe(true);
    }
  });
});

// ── full valid payload ────────────────────────────────────────────────────────

describe('full valid payload with all optional fields', () => {
  it('passes when all fields are correctly provided', () => {
    const result = createOfferSchema.safeParse({
      ...VALID,
      jobPostingId: 'b2c3d4e5-f6a7-8901-bcde-f12345678901',
      bonusAmount: '5000',
      bonusDescription: 'Annual performance bonus',
      workLocation: 'London, EC1A',
      workModel: 'HYBRID' as const,
      notes: 'Relocation support available.',
    });
    expect(result.success).toBe(true);
  });
});
