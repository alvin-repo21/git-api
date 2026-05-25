import { z } from 'zod';
import {
  JobTypeSchema,
  JobTitleStringSchema,
  WorkModelSchema,
  ExperienceLevelSchema,
  SalaryPeriodSchema,
  ScreeningQuestionSchema,
  HiringTeamMemberSchema,
} from '@payezy/contracts';

// ── Step 1: Job Details ──────────────────────────────────────────────────

export const jobDetailsSchema = z.object({
  title: z.string({ required_error: 'Job Title is required' }).trim()
    .min(1, 'Job Title is required')
    .pipe(
      JobTitleStringSchema
        .min(3, 'Minimum 3 characters')
        .max(120, 'Maximum 120 characters'),
    ),
  departmentId: z.string().optional(),
  employmentType: z.string({ required_error: 'Please select an employment type' }).pipe(JobTypeSchema),
  workModel: WorkModelSchema,
  officeLocation: z.string().optional(),
  experienceLevel: ExperienceLevelSchema.optional(),
  hiringManagerId: z.string().optional(),
  headcount: z.coerce.number({ invalid_type_error: 'Must be a number greater than 0' }).int('Must be a number greater than 0').min(1, 'Must be a number greater than 0').default(1),
  salaryMin: z.preprocess(
    (val) => (val === '' || (typeof val === 'number' && isNaN(val))) ? undefined : val,
    z.number().int().positive().optional(),
  ),
  salaryMax: z.preprocess(
    (val) => (val === '' || (typeof val === 'number' && isNaN(val))) ? undefined : val,
    z.number().int().positive().optional(),
  ),
  salaryPeriod: SalaryPeriodSchema.optional(),
  closingDate: z.string().optional(),
  isConfidential: z.boolean().default(false),
});

// ── Step 2: Description ──────────────────────────────────────────────────

export const descriptionSchema = z.object({
  description: z.string({ required_error: 'Job description is required' }).superRefine((val, ctx) => {
    const text = val.replace(/<[^>]*>/g, '').trim();
    if (text.length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Job description is required' });
      return;
    }
    if (text.length < 100) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Minimum 100 characters' });
      return;
    }
    if (text.length > 10000) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Maximum 10,000 characters' });
      return;
    }
    if (!/[a-zA-Z0-9]/.test(text)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Must contain at least one letter or number' });
    }
  }),
  requirements: z.string().optional(),
  benefits: z.string().optional(),
});

// ── Step 3: Screening Questions ──────────────────────────────────────────

export const screeningQuestionsSchema = z.object({
  screeningQuestions: z.array(ScreeningQuestionSchema).default([]),
});

// ── Step 4: Hiring Team ──────────────────────────────────────────────────

export const hiringTeamSchema = z.object({
  hiringTeam: z.array(HiringTeamMemberSchema).default([]),
});

// ── Step 5: Application Settings ─────────────────────────────────────────

export const applicationSettingsSchema = z.object({
  requireCoverLetter: z.boolean().default(false),
  rightToWorkCheck: z.boolean().default(true),
  remoteEligible: z.boolean().default(false),
  equalOpportunityStatement: z.string().optional(),
  gdprConsent: z.boolean().default(false),
});

// ── Step 6: Publishing ───────────────────────────────────────────────────

export const publishingSchema = z.object({
  publishToCareersPage: z.boolean().default(true),
  jobBoards: z.array(z.string()).default([]),
  internalNotes: z.string().trim().optional().refine(
    (val) => !val || /[a-zA-Z0-9]/.test(val),
    { message: 'Must contain at least one letter or number' },
  ),
});

// ── Full Wizard Schema ───────────────────────────────────────────────────

export const jobWizardSchema = jobDetailsSchema
  .merge(descriptionSchema)
  .merge(screeningQuestionsSchema)
  .merge(hiringTeamSchema)
  .merge(applicationSettingsSchema)
  .merge(publishingSchema)
  .superRefine((data, ctx) => {
    // Office location required for onsite/hybrid
    if ((data.workModel === 'ON_SITE' || data.workModel === 'HYBRID') && !data.officeLocation) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Office location is required for on-site and hybrid roles',
        path: ['officeLocation'],
      });
    }

    // Salary period required when any salary value is provided
    if ((data.salaryMin !== undefined || data.salaryMax !== undefined) && !data.salaryPeriod) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Salary Type is required when a salary value is entered',
        path: ['salaryPeriod'],
      });
    }

    // Salary min must not exceed salary max
    if (data.salaryMin !== undefined && data.salaryMax !== undefined && data.salaryMin > data.salaryMax) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Salary Min must be less than or equal to Salary Max',
        path: ['salaryMin'],
      });
    }

    // Closing date must be today or future
    if (data.closingDate) {
      const closing = new Date(data.closingDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (closing < today) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Application deadline must be today or a future date',
          path: ['closingDate'],
        });
      }
    }
  });

export type JobWizardFormData = z.infer<typeof jobWizardSchema>;
