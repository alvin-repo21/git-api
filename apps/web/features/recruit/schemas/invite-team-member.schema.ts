import { z } from 'zod';

/**
 * Form-side schema for the Invite Team Member modal.
 *
 * Superset of the API's `InviteTeamMemberSchema` from `@payezy/contracts`:
 * - empty-string tolerance on optional fields (react-hook-form inputs emit `""`)
 * - a UI-level `min(1)` on email for nicer messaging
 *
 * On submit, empty strings are stripped before posting to the API.
 */
// Optional free-text field: empty/whitespace is allowed (treated as "not provided"),
// but a provided value must contain at least one letter or number — mirrors the API's
// InviteTeamMemberSchema from `@payezy/contracts`.
const hasAlphanumeric = (val: string): boolean => !val.trim() || /[a-zA-Z0-9]/.test(val);

export const inviteTeamMemberFormSchema = z.object({
  fullName: z
    .string()
    .max(200, 'Full name must be 200 characters or fewer')
    .refine(hasAlphanumeric, 'Full name must contain at least one letter or number')
    .optional()
    .or(z.literal('')),
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  title: z
    .string()
    .max(200, 'Job title must be 200 characters or fewer')
    .refine(hasAlphanumeric, 'Job title must contain at least one letter or number')
    .optional()
    .or(z.literal('')),
  department: z
    .string()
    .max(200, 'Department must be 200 characters or fewer')
    .refine(hasAlphanumeric, 'Department must contain at least one letter or number')
    .optional()
    .or(z.literal('')),
  accessLevel: z.enum(['ADMIN', 'HR_MANAGER', 'RECRUITER', 'HIRING_MANAGER'], {
    errorMap: () => ({ message: 'Select an access level' }),
  }),
});

export type InviteTeamMemberFormValues = z.infer<typeof inviteTeamMemberFormSchema>;
