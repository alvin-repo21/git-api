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

  // PE-268: whitelist validation
  it('fails when title contains only special characters', () => {
    const errors = fieldErrors({ ...VALID, title: '!!!@@@###' });
    expect(errors.title?.length).toBeGreaterThan(0);
  });

  it('fails when title contains unapproved special characters', () => {
    const errors = fieldErrors({ ...VALID, title: '<script>alert</script>' });
    expect(errors.title?.length).toBeGreaterThan(0);
  });

  it('passes with approved special characters', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, title: 'VP - Operations' }).success).toBe(true);
    expect(jobWizardSchema.safeParse({ ...VALID, title: 'Head of People & Culture' }).success).toBe(true);
    expect(jobWizardSchema.safeParse({ ...VALID, title: 'Designer/Developer' }).success).toBe(true);
    expect(jobWizardSchema.safeParse({ ...VALID, title: 'Sr. Analyst' }).success).toBe(true);
    expect(jobWizardSchema.safeParse({ ...VALID, title: 'Lead Engineer (Mobile)' }).success).toBe(true);
    expect(jobWizardSchema.safeParse({ ...VALID, title: 'Manager, Marketing' }).success).toBe(true);
    expect(jobWizardSchema.safeParse({ ...VALID, title: "Director's Assistant" }).success).toBe(true);
    expect(jobWizardSchema.safeParse({ ...VALID, title: "Children's Author" }).success).toBe(true);
    expect(jobWizardSchema.safeParse({ ...VALID, title: 'C++ Developer' }).success).toBe(true);
    expect(jobWizardSchema.safeParse({ ...VALID, title: 'C# Engineer' }).success).toBe(true);
  });

  it('fails when title contains only approved non-alphanumeric characters', () => {
    const errors = fieldErrors({ ...VALID, title: '---' });
    expect(errors.title).toContain('Must contain at least one letter or number');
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

  it('fails with "Job description is required" when description is an empty string', () => {
    const errors = fieldErrors({ ...VALID, description: '' });
    expect(errors.description).toContain('Job description is required');
  });

  it('fails with "Job description is required" when description is empty Tiptap HTML', () => {
    const errors = fieldErrors({ ...VALID, description: '<p></p>' });
    expect(errors.description).toContain('Job description is required');
  });

  it('passes when description is valid HTML containing 100+ visible characters', () => {
    expect(
      jobWizardSchema.safeParse({ ...VALID, description: `<p>${'x'.repeat(100)}</p>` }).success,
    ).toBe(true);
  });

  it('shows "Minimum 100 characters" (not "required") when HTML strips to below 100 visible chars', () => {
    const errors = fieldErrors({ ...VALID, description: '<p>Short text</p>' });
    expect(errors.description).toContain('Minimum 100 characters');
    expect(errors.description).not.toContain('Job description is required');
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
      jobWizardSchema.safeParse({ ...VALID, salaryMin: 30000, salaryMax: 50000, salaryPeriod: 'ANNUAL' }).success,
    ).toBe(true);
  });

  it('passes when salaryMin equals salaryMax', () => {
    expect(
      jobWizardSchema.safeParse({ ...VALID, salaryMin: 45000, salaryMax: 45000, salaryPeriod: 'ANNUAL' }).success,
    ).toBe(true);
  });

  it('fails when salaryMin is greater than salaryMax', () => {
    const errors = fieldErrors({ ...VALID, salaryMin: 80000, salaryMax: 40000 });
    expect(errors.salaryMin).toContain('Salary Min must be less than or equal to Salary Max');
  });

  it('passes when only salaryMin is provided (no salaryMax)', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, salaryMin: 50000, salaryPeriod: 'ANNUAL' }).success).toBe(true);
  });

  it('passes when only salaryMax is provided (no salaryMin)', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, salaryMax: 80000, salaryPeriod: 'ANNUAL' }).success).toBe(true);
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

// ── PE-271: Salary Type required when salary is provided ──────────────────
describe('PE-271: Salary Type required when salary is provided', () => {
  it('fails when salaryMin is set but salaryPeriod is absent', () => {
    const errors = fieldErrors({ ...VALID, salaryMin: 50000 });
    expect(errors.salaryPeriod).toContain('Salary Type is required when a salary value is entered');
  });

  it('fails when salaryMax is set but salaryPeriod is absent', () => {
    const errors = fieldErrors({ ...VALID, salaryMax: 80000 });
    expect(errors.salaryPeriod).toContain('Salary Type is required when a salary value is entered');
  });

  it('fails when both salary values are set but salaryPeriod is absent', () => {
    const errors = fieldErrors({ ...VALID, salaryMin: 30000, salaryMax: 60000 });
    expect(errors.salaryPeriod).toContain('Salary Type is required when a salary value is entered');
  });

  it('passes when salaryMin is set and salaryPeriod is provided', () => {
    expect(
      jobWizardSchema.safeParse({ ...VALID, salaryMin: 50000, salaryPeriod: 'ANNUAL' }).success,
    ).toBe(true);
  });

  it('passes when salaryMax is set and salaryPeriod is provided', () => {
    expect(
      jobWizardSchema.safeParse({ ...VALID, salaryMax: 80000, salaryPeriod: 'MONTHLY' }).success,
    ).toBe(true);
  });

  it('passes when no salary values are set (salaryPeriod not required)', () => {
    expect(jobWizardSchema.safeParse({ ...VALID }).success).toBe(true);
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
    const errors = fieldErrors({ ...VALID, headcount: 0 });
    expect(errors.headcount).toContain('Must be a number greater than 0');
  });

  it('fails when headcount is negative', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, headcount: -1 }).success).toBe(false);
  });
});

// ── PE-265: Screening questions validation ────────────────────────────────
describe('PE-265: Screening questions', () => {
  it('passes with empty screeningQuestions array', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, screeningQuestions: [] }).success).toBe(true);
  });

  it('passes with a valid question', () => {
    expect(
      jobWizardSchema.safeParse({
        ...VALID,
        screeningQuestions: [{ id: 'q1', question: 'Do you have 5+ years experience?', type: 'TEXT', required: true }],
      }).success,
    ).toBe(true);
  });

  it('fails when question text is empty', () => {
    const result = jobWizardSchema.safeParse({
      ...VALID,
      screeningQuestions: [{ id: 'q1', question: '', type: 'TEXT', required: false }],
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes('question'))).toBe(true);
    }
  });
});

// ── PE-267: Hiring team validation ────────────────────────────────────────
describe('PE-267: Hiring team', () => {
  it('passes with empty hiringTeam array', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, hiringTeam: [] }).success).toBe(true);
  });

  it('passes with a valid team member', () => {
    expect(
      jobWizardSchema.safeParse({
        ...VALID,
        hiringTeam: [{ userId: 'user-abc-123', role: 'RECRUITER' }],
      }).success,
    ).toBe(true);
  });

  it('fails when userId is empty', () => {
    const result = jobWizardSchema.safeParse({
      ...VALID,
      hiringTeam: [{ userId: '', role: 'INTERVIEWER' }],
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes('userId'))).toBe(true);
    }
  });
});

// ── PE-268: Alphanumeric requirement ─────────────────────────────────────
describe('PE-268: alphanumeric validation', () => {
  // Title
  it('fails when title contains only special characters', () => {
    const errors = fieldErrors({ ...VALID, title: '!!!@@@###' });
    expect(errors.title).toContain('Must contain at least one letter or number');
  });

  it('fails when title is only whitespace', () => {
    const errors = fieldErrors({ ...VALID, title: '   ' });
    expect(errors.title?.[0]).toBeTruthy();
  });

  it('passes when title has alphanumeric characters', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, title: 'Dev123' }).success).toBe(true);
  });

  // Description
  it('fails when description contains only special characters', () => {
    const errors = fieldErrors({ ...VALID, description: '!'.repeat(100) });
    expect(errors.description).toContain('Must contain at least one letter or number');
  });

  it('passes when description has alphanumeric characters', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, description: 'x'.repeat(100) }).success).toBe(true);
  });

  // Internal Notes
  it('passes when internalNotes is absent', () => {
    const { ...rest } = VALID;
    expect(jobWizardSchema.safeParse(rest).success).toBe(true);
  });

  it('passes when internalNotes has alphanumeric characters', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, internalNotes: 'Budget approved Q3' }).success).toBe(true);
  });

  it('fails when internalNotes contains only special characters', () => {
    const errors = fieldErrors({ ...VALID, internalNotes: '!!!@@@###' });
    expect(errors.internalNotes).toContain('Must contain at least one letter or number');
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

// ── PE-268: Screening questions alphanumeric ──────────────────────────────
describe('PE-268: Screening questions alphanumeric', () => {
  it('fails when question contains only special characters', () => {
    const result = jobWizardSchema.safeParse({
      ...VALID,
      screeningQuestions: [{ id: 'q1', question: '!!!@@@###', type: 'TEXT', required: false }],
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes('question'))).toBe(true);
    }
  });

  it('passes when question contains alphanumeric characters', () => {
    expect(
      jobWizardSchema.safeParse({
        ...VALID,
        screeningQuestions: [
          { id: 'q1', question: 'Do you have 5+ years experience?', type: 'TEXT', required: true },
        ],
      }).success,
    ).toBe(true);
  });
});

// ── PE-267: Hiring team userId must be non-empty ─────────────────────────
// userId is populated from a dropdown (UUID), never typed manually.
// Alphanumeric regex not applied — meaningful constraint is non-empty only.
describe('PE-267: Hiring team userId non-empty', () => {
  it('fails when userId is an empty string', () => {
    const result = jobWizardSchema.safeParse({
      ...VALID,
      hiringTeam: [{ userId: '', role: 'RECRUITER' }],
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes('userId'))).toBe(true);
    }
  });

  it('passes when userId is a valid UUID string', () => {
    expect(
      jobWizardSchema.safeParse({
        ...VALID,
        hiringTeam: [{ userId: '00000000-0000-0000-0000-000000000010', role: 'HIRING_MANAGER' }],
      }).success,
    ).toBe(true);
  });
});

// ── remoteEligible ────────────────────────────────────────────────────────
describe('remoteEligible', () => {
  it('defaults to false when omitted', () => {
    const { remoteEligible: _r, ...rest } = VALID;
    const result = jobWizardSchema.safeParse(rest);
    if (result.success) expect(result.data.remoteEligible).toBe(false);
  });

  it('passes when true', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, remoteEligible: true }).success).toBe(true);
  });

  it('passes when false', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, remoteEligible: false }).success).toBe(true);
  });

  it('fails when a non-boolean string is passed', () => {
    expect(jobWizardSchema.safeParse({ ...VALID, remoteEligible: 'yes' }).success).toBe(false);
  });
});
