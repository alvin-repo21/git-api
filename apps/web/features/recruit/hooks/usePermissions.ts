'use client';

/**
 * usePermissions — fetches the current user's effective recruit permissions
 * from GET /recruit/me/permissions.
 *
 * Why this exists (PE-393): the CASL ability used to be built from the
 * hardcoded DEFAULT_PERMISSIONS keyed by role, so the UI couldn't see a
 * tenant admin's customisation of the role matrix (e.g. "Create Job Posting"
 * disabled for Recruiter). Feeding these effective keys into useAbility makes
 * UI affordances match what the backend actually allows.
 *
 * Company admins are skipped — buildAbilityForModule short-circuits them to
 * `manage all` regardless of the config, so the request would be wasted.
 *
 * The query keys on the active role so switching tenant/module refetches.
 */

import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { fetchMyPermissions } from '../api/me';

export function usePermissions() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const activeRole = useAuthStore((s) => s.activeRole);
  const isCompanyAdmin = useAuthStore((s) => s.isCompanyAdmin);

  return useQuery({
    queryKey: ['permissions', tenantId, activeRole?.module, activeRole?.role],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchMyPermissions(tenantId);
    },
    enabled: !!tenantId && !!activeRole && !isCompanyAdmin,
    staleTime: 5 * 60_000,
    retry: 1,
  });
}
