import { z } from 'zod';

/**
 * Form-side schema for the public /accept-invite page.
 *
 * Email / tenantId / branchId / accessLevel / invitationToken come from the
 * validate-invite response (server-trusted) and aren't form inputs. The user
 * only provides password + optionally fullName.
 */
export const acceptInviteFormSchema = z
  .object({
    fullName: z
      .string()
      .min(2, 'Please enter your name')
      .max(200, 'Name must be 200 characters or fewer'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be 128 characters or fewer'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export type AcceptInviteFormValues = z.infer<typeof acceptInviteFormSchema>;
