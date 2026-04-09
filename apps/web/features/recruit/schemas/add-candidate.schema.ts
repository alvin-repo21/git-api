import { z } from 'zod';

// Letters, hyphens, and apostrophes only — per PE-58 field spec
const nameRegex = /^[A-Za-z\-']+$/;

// UK phone: +44 followed by 10 digits, or 07 followed by 9 digits (11 digits total)
const ukPhoneRegex = /^(\+44\d{10}|07\d{9})$/;

export const addCandidateSchema = z.object({
  firstName: z
    .string()
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must be 50 characters or fewer')
    .regex(nameRegex, 'Letters, hyphens and apostrophes only'),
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
  source: z
    .enum(['DIRECT', 'LINKEDIN', 'REED', 'INDEED', 'REFERRAL', 'CV_LIBRARY', 'AGENCY', 'OTHER'])
    .optional(),
  location: z.string().max(200, 'Location must be 200 characters or fewer').optional().or(z.literal('')),
  coverLetter: z.string().optional().or(z.literal('')),
  // UK GDPR Article 7 — must be explicitly ticked; pre-ticked boxes are invalid.
  gdprConsent: z.literal(true, {
    errorMap: () => ({
      message: 'GDPR consent is required before storing candidate data',
    }),
  }),
});

export type AddCandidateFormValues = z.infer<typeof addCandidateSchema>;
