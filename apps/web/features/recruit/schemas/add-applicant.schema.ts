import { z } from 'zod';
import { EmploymentPreferenceSchema } from '@payezy/contracts';

// Letters, hyphens, and apostrophes only — per PE-58 field spec
const nameRegex = /^[A-Za-z\-']+$/;

// UK phone: +44 followed by 10 digits, or 07 followed by 9 digits (11 digits total)
const ukPhoneRegex = /^(\+44\d{10}|07\d{9})$/;

// ── PE-191 — CV upload constraints ──────────────────────────────────────────
// MIME types are matched against `File.type` from the browser. The error
// messages here are AC-literal — they're rendered verbatim under the field.
export const ACCEPTED_CV_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;

export const ACCEPTED_CV_EXTENSIONS = '.pdf,.doc,.docx';
export const MAX_CV_SIZE_BYTES = 10 * 1024 * 1024;

export const cvFileSchema = z
  .custom<File>((v) => typeof File !== 'undefined' && v instanceof File, {
    message: 'Only PDF, DOC, DOCX files are allowed',
  })
  .refine(
    (f) => (ACCEPTED_CV_MIME_TYPES as readonly string[]).includes(f.type),
    'Only PDF, DOC, DOCX files are allowed',
  )
  .refine((f) => f.size <= MAX_CV_SIZE_BYTES, 'File size must not exceed 10MB');

export const addApplicantSchema = z.object({
  firstName: z
    .string()
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must be 50 characters or fewer')
    .regex(nameRegex, 'Letters, hyphens and apostrophes only'),
  middleName: z
    .string()
    .max(50, 'Middle name must be 50 characters or fewer')
    .regex(/^[A-Za-z\-'.]*$/, 'Letters, hyphens, apostrophes and dots only')
    .optional(),
  lastName: z
    .string()
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name must be 50 characters or fewer')
    .regex(nameRegex, 'Letters, hyphens and apostrophes only'),
  email: z.string().email('Enter a valid email address'),
  phone: z
    .string()
    .regex(ukPhoneRegex, 'Enter a UK phone number (+44XXXXXXXXXX or 07XXXXXXXXX)')
    .optional()
    .or(z.literal('')),
  currentTitle: z.string().max(200, 'Current title must be 200 characters or fewer').optional().or(z.literal('')),
  jobPostingId: z.string().uuid('Please select a job'),
  stage: z.string().default('APPLIED'),
  source: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.enum(['DIRECT', 'LINKEDIN', 'REED', 'INDEED', 'REFERRAL', 'CV_LIBRARY', 'AGENCY', 'OTHER']).optional(),
  ),
  // PE-297: Permanent / Temporary / Both — required at the form layer; the backend column is NULLable
  // so legacy candidates predating this field can still exist (rendered as "Not set" in UI).
  // Enum values mirror EmploymentPreferenceSchema in @payezy/contracts; the type is reused below.
  employmentPreference: z.enum(EmploymentPreferenceSchema.options, {
    errorMap: () => ({ message: 'Please select an employment type preference' }),
  }),
  // PE-299: Structured UK address (replaces free-text location)
  addressLine1: z.string().min(1, 'Address line 1 is required').max(200, 'Address line 1 must be 200 characters or fewer'),
  addressLine2: z.string().max(200, 'Address line 2 must be 200 characters or fewer').optional().or(z.literal('')),
  town: z.string().min(1, 'Town / city is required').max(100, 'Town must be 100 characters or fewer'),
  county: z.string().max(100, 'County must be 100 characters or fewer').optional().or(z.literal('')),
  postcode: z
    .string()
    .min(1, 'Postcode is required')
    .regex(/^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i, 'Please enter a valid UK postcode (e.g. NE1 1AB)')
    .transform((v) => v.trim().toUpperCase().replace(/\s+/g, '').replace(/(.+?)(\d[A-Z]{2})$/, '$1 $2')),
  coverLetter: z
    .string()
    .max(5000, 'Cover letter must be 5000 characters or fewer')
    .optional()
    .or(z.literal('')),
  // PE-191 — optional CV file. Refinements enforce MIME + size with the AC-literal
  // error messages so the field error renders the exact wording from the spec.
  cv: cvFileSchema.optional(),
  tagIds: z.array(z.string()).max(10, 'Maximum 10 tags allowed').default([]),
  // UK GDPR Article 7 — must be explicitly ticked; pre-ticked boxes are invalid.
  gdprConsent: z.literal(true, {
    errorMap: () => ({
      message: 'GDPR consent is required before storing candidate data',
    }),
  }),
});

export type AddApplicantFormValues = z.infer<typeof addApplicantSchema>;
