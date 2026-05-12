/**
 * useIntegrationEvents — paginated list of `integration_events` rows for
 * the admin debug page (PE-262).
 *
 * Mirrors `useIntegrationsOverview` for parity: tenantId-scoped query key,
 * `enabled` gated on tenantId, no auto-retry on 401/403. The filter object
 * is part of the query key so each filter change yields its own cache
 * entry — back/forward keep their results without a refetch.
 *
 * 403 is the "non-admin tried to load this page" path — the page-level
 * permission gate avoids it, but we still suppress retries so a stray
 * call doesn't waste three round-trips.
 */

'use client';

import { useQuery } from '@tanstack/react-query';
import type { IntegrationEventsListResponse } from '@payezy/contracts';

import {
  fetchIntegrationEvents,
  type FetchIntegrationEventsParams,
} from '../api/integrations';
import { useAuthStore } from '../stores/authStore';
import type { ApiError } from '../types';

export function useIntegrationEvents(params: FetchIntegrationEventsParams = {}) {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery<IntegrationEventsListResponse>({
    queryKey: ['integrations', 'events', tenantId, params],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchIntegrationEvents(tenantId, params);
    },
    enabled: !!tenantId,
    retry: (failureCount, err) => {
      const code = (err as Partial<ApiError>)?.statusCode;
      if (code === 403 || code === 401) return false;
      return failureCount < 3;
    },
  });
}
