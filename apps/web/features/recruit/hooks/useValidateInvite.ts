'use client';

import { useQuery } from '@tanstack/react-query';

import { validateInviteToken } from '../api/team-members';

/**
 * Validates an invitation token against the public `/validate-invite` endpoint.
 * No auth context required — the token itself carries the `{tenantId}.{uuid}` prefix
 * that lets the backend resolve the tenant.
 */
export function useValidateInvite(token: string | undefined) {
  return useQuery({
    queryKey: ['validate-invite', token],
    queryFn: () => {
      if (!token) throw new Error('Missing invitation token');
      return validateInviteToken(token);
    },
    enabled: !!token,
    retry: false, // 400/404/422 are terminal — don't retry
  });
}
