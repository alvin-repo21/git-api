/**
 * PE-52 — Unit tests: Zod schema validation
 *
 * These are pure data tests — no DOM, no rendering.
 * Covers every validation rule from the PE-52 field requirements.
 */
import { describe, it, expect } from 'vitest';
import { jobWizardSchema } from '../job-wizard.schema';

// ── Minimal valid payload covering all required fields ────────────────────
const VALID = {
  title: 'Senior Software Engineer',
  description: 'x'.repeat(100),
  employmentType: 'FULL_TIME' as const,
  workModel: 'REMOTE' as const,
  headcount: 1,
  isConfidential: false,
  requirements: '',
  benefits: '',
  screeningQuestions: [] as never[],
  hiringTeam: [] as never[],
  requireCoverLetter: false,
  rightToWorkCheck: true,
  remoteEligible: false,
  gdprConsent: false,
  publishToCareersPage: true,
  jobBoards: [] as string[],
};

// Helper to extract field-level errors from a failed parse
function fieldErrors(data: unknown) {
  const result = jobWizardSchema.safeParse(data);
  if (result.success) return {};
  return result.error.flatten().fieldErrors;
}

// ── Job Title ─────────────────────────────────────────────────────────────
describe('Job Title', () => {
  it('passes with a 3-character title', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, title: 'Dev' }).success).toBe(true);
  });

  it('passes with exactly 120 characters', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, title: 'A'.repeat(120) }).success).toBe(true);
  });

  it('fails when title is shorter than 3 characters', () => {
    const errors = fieldErrors({ ...VALID, title: 'AB' });
    expect(errors.title).toContain('Minimum 3 characters');
  });

  it('fails when title exceeds 120 characters', () => {
    const errors = fieldErrors({ ...VALID, title: 'A'.repeat(121) });
    expect(errors.title).toContain('Maximum 120 characters');
  });

  it('fails when title is missing entirely', () => {
    const { title: _t, ...rest } = VALID;
    expect(jobWizardSchema.safeParse(rest).success).toBe(false);
  });
});

// ── Job Description ───────────────────────────────────────────────────────
describe('Job Description', () => {
  it('passes with exactly 100 characters', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, description: 'x'.repeat(100) }).success).toBe(true);
  });

  it('passes with exactly 10,000 characters', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, description: 'x'.repeat(10000) }).success).toBe(true);
  });

  it('fails when description is below 100 characters', () => {
    const errors = fieldErrors({ ...VALID, description: 'Too short' });
    expect(errors.description).toContain('Minimum 100 characters');
  });

  it('fails when description exceeds 10,000 characters', () => {
    const errors = fieldErrors({ ...VALID, description: 'x'.repeat(10001) });
    expect(errors.description).toContain('Maximum 10,000 characters');
  });
});

// ── Employment Type ───────────────────────────────────────────────────────
describe('Employment Type', () => {
  const TYPES = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'TEMPORARY'] as const;

  TYPES.forEach((t) => {
    it(`accepts "${t}"`, () => {
      expect(jobWizardSchema.safeParse({ ...VALID, employmentType: t }).success).toBe(true);
    });
  });

  it('rejects an unknown employment type', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, employmentType: 'FREELANCE' }).success).toBe(false);
  });
});

// ── Work Model / Office Location (conditional) ────────────────────────────
describe('Work Model & Office Location', () => {
  it('does not require officeLocation when workModel is remote', () => {
    expect(
      jobWizardSchema.safeParse({ ...VALID, workModel: 'REMOTE', officeLocation: undefined }).success,
    ).toBe(true);
  });

  it('requires officeLocation when workModel is onsite', () => {
    const errors = fieldErrors({ ...VALID, workModel: 'ON_SITE', officeLocation: undefined });
    expect(errors.officeLocation).toContain(
      'Office location is required for on-site and hybrid roles',
    );
  });

  it('requires officeLocation when workModel is hybrid', () => {
    const errors = fieldErrors({ ...VALID, workModel: 'HYBRID', officeLocation: undefined });
    expect(errors.officeLocation).toContain(
      'Office location is required for on-site and hybrid roles',
    );
  });

  it('passes when officeLocation is supplied for onsite', () => {
    expect(
      jobWizardSchema.safeParse({ ...VALID, workModel: 'ON_SITE', officeLocation: 'London HQ' }).success,
    ).toBe(true);
  });

  it('passes when officeLocation is supplied for hybrid', () => {
    expect(
      jobWizardSchema.safeParse({ ...VALID, workModel: 'HYBRID', officeLocation: 'Manchester' }).success,
    ).toBe(true);
  });
});

// ── Salary validation (cross-field) ──────────────────────────────────────
describe('Salary Min / Max', () => {
  it('passes when salaryMin < salaryMax', () => {
    expect(
      jobWizardSchema.safeParse({ ...VALID, salaryMin: 30000, salaryMax: 50000 }).success,
    ).toBe(true);
  });

  it('passes when salaryMin equals salaryMax', () => {
    expect(
      jobWizardSchema.safeParse({ ...VALID, salaryMin: 45000, salaryMax: 45000 }).success,
    ).toBe(true);
  });

  it('fails when salaryMin is greater than salaryMax', () => {
    const errors = fieldErrors({ ...VALID, salaryMin: 80000, salaryMax: 40000 });
    expect(errors.salaryMin).toContain('Salary Min must be less than or equal to Salary Max');
  });

  it('passes when only salaryMin is provided (no salaryMax)', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, salaryMin: 50000 }).success).toBe(true);
  });

  it('passes when only salaryMax is provided (no salaryMin)', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, salaryMax: 80000 }).success).toBe(true);
  });

  it('passes when neither salary field is provided', () => {
    expect(jobWizardSchema.safeParse({ ...VALID }).success).toBe(true);
  });

  it('fails when salaryMin is zero (must be positive)', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, salaryMin: 0 }).success).toBe(false);
  });

  it('fails when salaryMax is negative', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, salaryMax: -1000 }).success).toBe(false);
  });
});

// ── Salary Type ───────────────────────────────────────────────────────────
describe('Salary Type', () => {
  const periods = ['ANNUAL', 'MONTHLY', 'DAILY', 'HOURLY'] as const;

  periods.forEach((p) => {
    it(`accepts "${p}"`, () => {
      expect(jobWizardSchema.safeParse({ ...VALID, salaryPeriod: p }).success).toBe(true);
    });
  });

  it('passes when salaryPeriod is omitted (optional field)', () => {
    expect(jobWizardSchema.safeParse({ ...VALID }).success).toBe(true);
  });

  it('rejects an unknown salary period', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, salaryPeriod: 'WEEKLY' }).success).toBe(false);
  });
});

// ── Application Deadline ──────────────────────────────────────────────────
describe('Application Deadline', () => {
  function dateString(offsetDays: number) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split('T')[0]!;
  }

  it('passes when no closing date is provided', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, closingDate: undefined }).success).toBe(true);
  });

  it('passes when closing date is today', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, closingDate: dateString(0) }).success).toBe(true);
  });

  it('passes when closing date is in the future', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, closingDate: dateString(30) }).success).toBe(true);
  });

  it('fails when closing date is in the past', () => {
    const errors = fieldErrors({ ...VALID, closingDate: dateString(-1) });
    expect(errors.closingDate).toContain('Application deadline must be today or a future date');
  });
});

// ── Headcount ─────────────────────────────────────────────────────────────
describe('Headcount', () => {
  it('defaults to 1 when omitted', () => {
    const { headcount: _h, ...rest } = VALID;
    const result = jobWizardSchema.safeParse(rest);
    if (result.success) expect(result.data.headcount).toBe(1);
  });

  it('passes with headcount = 1', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, headcount: 1 }).success).toBe(true);
  });

  it('passes with headcount = 10', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, headcount: 10 }).success).toBe(true);
  });

  it('fails when headcount is 0', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, headcount: 0 }).success).toBe(false);
  });

  it('fails when headcount is negative', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, headcount: -1 }).success).toBe(false);
  });
});

// ── Full valid payload ────────────────────────────────────────────────────
describe('Full valid payload', () => {
  it('passes with all fields correctly filled', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const result = jobWizardSchema.safeParse({
      ...VALID,
      title: 'Senior Software Engineer',
      description: 'We are hiring a senior engineer to join our team. '.repeat(3),
      employmentType: 'FULL_TIME',
      workModel: 'HYBRID',
      officeLocation: 'London HQ',
      experienceLevel: 'SENIOR',
      departmentId: 'dept-123',
      hiringManagerId: 'user-456',
      headcount: 2,
      salaryMin: 70000,
      salaryMax: 90000,
      salaryPeriod: 'ANNUAL',
      closingDate: tomorrow.toISOString().split('T')[0],
      isConfidential: false,
      gdprConsent: true,
      publishToCareersPage: true,
      jobBoards: ['indeed', 'linkedin'],
    });
    expect(result.success).toBe(true);
  });
});
