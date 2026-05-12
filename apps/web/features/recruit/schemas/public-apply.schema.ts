import { z } from 'zod'

import { cvFileSchema } from './add-candidate.schema'

/**
 * PE-263 — FE-side Zod schema for the public apply form. Mirrors the backend's
 * `PublicApplyPayloadSchema` (from `@payezy/contracts`) but typed against the
 * form's UI controls — booleans are real booleans, GDPR is `z.literal(true)`,
 * file is a `File`. The job's per-role flags (`requireCoverLetter`,
 * `rightToWorkCheck`) are NOT enforced here in the form schema; the parent
 * form component refines the schema at runtime so error messages can reference
 * the actual job (e.g. "Cover letter required for this role").
 */
export const publicApplyBaseSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  email: z.string().email('Enter a valid email address').max(255),
  phone: z.string().max(50).optional().or(z.literal('')),
  coverLetterText: z.string().max(20_000).optional().or(z.literal('')),
  rightToWorkConfirmed: z.boolean().optional(),
  gdprConsent: z.literal(true, {
    errorMap: () => ({ message: 'You must consent to applying for this role' }),
  }),
  cv: cvFileSchema,
})

export type PublicApplyFormValues = z.infer<typeof publicApplyBaseSchema>

/**
 * Returns a refined schema that enforces the job's per-role requirements
 * (cover letter, right-to-work). Used by `<ApplyForm>` so the resolver knows
 * to reject the submit when those flags are set but the corresponding field
 * is empty.
 */
export function applySchemaForJob(opts: {
  requireCoverLetter: boolean
  rightToWorkCheck: boolean
}): typeof publicApplyBaseSchema {
  // The narrowed return type stays compatible with zodResolver. We don't tag
  // the refinement on the type itself — `superRefine` mutates validation, not
  // the inferred shape.
  return publicApplyBaseSchema.superRefine((data, ctx) => {
    if (opts.requireCoverLetter && (!data.coverLetterText || data.coverLetterText.length === 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['coverLetterText'],
        message: 'Cover letter is required for this role',
      })
    }
    if (opts.rightToWorkCheck && data.rightToWorkConfirmed !== true) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['rightToWorkConfirmed'],
        message: 'Please confirm your right to work',
      })
    }
  }) as unknown as typeof publicApplyBaseSchema
}
