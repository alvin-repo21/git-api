import { z } from 'zod';

/**
 * Form-side schema for the Edit Team Member sheet.
 *
 * Email is read-only at the UI level — not a form field. fullName stays editable
 * but is not part of PE-79's core AC (role/title/department). Included because
 * the API accepts it and it's the natural shape of an Edit modal.
 */
export const editTeamMemberFormSchema = z.object({
  fullName: z
    .string()
    .max(200, 'Full name must be 200 characters or fewer')
    .optional()
    .or(z.literal('')),
  title: z
    .string()
    .max(200, 'Job title must be 200 characters or fewer')
    .optional()
    .or(z.literal('')),
  department: z
    .string()
    .max(200, 'Department must be 200 characters or fewer')
    .optional()
    .or(z.literal('')),
  accessLevel: z.enum(['ADMIN', 'HR_MANAGER', 'RECRUITER', 'HIRING_MANAGER'], {
    errorMap: () => ({ message: 'Select an access level' }),
  }),
});

export type EditTeamMemberFormValues = z.infer<typeof editTeamMemberFormSchema>;
