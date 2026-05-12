/**
 * useIntegrationsOverview — fetch the integrations summary + categorised list
 * for the active tenant (PE-261).
 *
 * Returns 403 silently (no auto-retry) when the user's role lacks
 * `recruit:integrations:read`. The page-level guard inspects role first; this
 * is belt-and-braces for client/server drift.
 */

'use client';

import { useQuery } from '@tanstack/react-query';
import type { IntegrationsOverviewResponse } from '@payezy/contracts';

import { fetchIntegrationsOverview } from '../api/integrations';
import { useAuthStore } from '../stores/authStore';
import type { ApiError } from '../types';

export function useIntegrationsOverview() {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery<IntegrationsOverviewResponse>({
    queryKey: ['integrations', 'overview', tenantId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchIntegrationsOverview(tenantId);
    },
    enabled: !!tenantId,
    retry: (failureCount, err) => {
      // ApiError is a typed shape, not a class — duck-type for statusCode.
      const code = (err as Partial<ApiError>)?.statusCode;
      if (code === 403 || code === 401) return false;
      return failureCount < 3;
    },
  });
}
