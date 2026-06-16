/**
 * create-offer.schema.ts — UI-layer Zod schema for the Create Offer sheet.
 *
 * Imports enum schemas from @payezy/contracts where available.
 * Adds UI-only concerns:
 *   - startDate uses DD/MM/YYYY format (converted to YYYY-MM-DD before API call)
 *   - annualLeaveDays enforces ≥28 at the form level (BR-015) so the button
 *     stays disabled before we even reach the API
 *   - pension percentages have no min block — BR-016 warnings shown via watch()
 */

import { z } from 'zod';
import {
  EmploymentTypeSchema,
  OfferTypeSchema,
  SalaryPeriodSchema,
  WorkModelSchema,
} from '@payezy/contracts';

// DD/MM/YYYY
const ddmmyyyyRegex = /^\d{2}\/\d{2}\/\d{4}$/;

// Monetary: digits with up to 4 decimal places (matches SalaryAmountSchema on the API)
const monetaryRegex = /^\d+(\.\d{1,4})?$/;

export const createOfferSchema = z.object({
  // ── Candidate & Job ──────────────────────────────────────────────────────────
  applicationId: z.string().uuid('Please select a candidate'),
  jobPostingId: z.string().uuid('Please select a job').optional().or(z.literal('')),

  // ── Role Details ─────────────────────────────────────────────────────────────
  jobTitleOffered: z
    .string()
    .min(1, 'Job title is required')
    .max(200, 'Job title must be 200 characters or fewer'),
  employmentType: EmploymentTypeSchema,
  offerType: OfferTypeSchema,

  // ── Compensation ─────────────────────────────────────────────────────────────
  salary: z
    .string()
    .regex(monetaryRegex, 'Enter a valid amount (e.g. 45000 or 45000.00)')
    .min(1, 'Salary is required'),
  currency: z.string().length(3).default('GBP'),
  salaryPeriod: z.enum(SalaryPeriodSchema.options, {
    required_error: 'Select a salary period',
  }),
  bonusAmount: z
    .string()
    .regex(monetaryRegex, 'Enter a valid amount')
    .optional()
    .or(z.literal('')),
  bonusDescription: z
    .string()
    .max(500, 'Bonus description must be 500 characters or fewer')
    .optional()
    .or(z.literal('')),

  // ── Work & Terms ─────────────────────────────────────────────────────────────
  workLocation: z
    .string()
    .max(200, 'Work location must be 200 characters or fewer')
    .optional()
    .or(z.literal('')),
  workModel: WorkModelSchema.optional(),
  // DD/MM/YYYY — converted to YYYY-MM-DD in the mutation fn
  startDate: z
    .string()
    .regex(ddmmyyyyRegex, 'Enter a date in DD/MM/YYYY format')
    .refine((val) => {
      const [dd, mm, yyyy] = val.split('/').map(Number);
      const date = new Date(yyyy!, mm! - 1, dd!);
      return date > new Date();
    }, 'Start date must be in the future'),
  hoursPerWeek: z.coerce
    .number()
    .positive('Hours per week must be positive')
    .max(168, 'Cannot exceed 168 hours per week')
    .default(37.5),
  probationMonths: z.coerce
    .number()
    .int('Probation months must be a whole number')
    .min(0, 'Cannot be negative')
    .max(24, 'Cannot exceed 24 months')
    .default(3),
  noticeEmployer: z.string().max(50).default('1 month'),
  noticeEmployee: z.string().max(50).default('1 month'),
  // BR-015: ≥28 days blocked at form level — keeps submit buttons disabled
  annualLeaveDays: z.coerce
    .number()
    .int('Annual leave must be a whole number')
    .min(28, 'Minimum 28 days (UK Working Time Regulations 1998)'),
  notes: z
    .string()
    .max(2000, 'Notes must be 2000 characters or fewer')
    .optional()
    .or(z.literal('')),

  // ── Pension (BR-016: warnings only — no min block) ───────────────────────────
  employerPensionPct: z.coerce
    .number()
    .min(0, 'Cannot be negative')
    .max(100, 'Cannot exceed 100%')
    .default(3),
  employeePensionPct: z.coerce
    .number()
    .min(0, 'Cannot be negative')
    .max(100, 'Cannot exceed 100%')
    .default(5),
});

export type CreateOfferFormValues = z.infer<typeof createOfferSchema>;

export const createOfferDefaults: Partial<CreateOfferFormValues> = {
  currency: 'GBP',
  // salaryPeriod intentionally unset so the field shows its "Select Period"
  // placeholder instead of auto-selecting ANNUAL (PE-359). The schema's
  // .default('ANNUAL') still fills it on submit if the user leaves it untouched.
  hoursPerWeek: 37.5,
  probationMonths: 3,
  noticeEmployer: '1 month',
  noticeEmployee: '1 month',
  annualLeaveDays: 28,
  employerPensionPct: 3,
  employeePensionPct: 5,
};
