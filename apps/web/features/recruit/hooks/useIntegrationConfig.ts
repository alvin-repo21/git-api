/**
 * useIntegrationConfig — load the persisted config for a single provider
 * to seed the Configure drawer form (PE-261).
 *
 * 404 when the provider isn't connected — surfaced as the query's error
 * state; the drawer never opens for a not-connected provider anyway.
 * 403 when role lacks `:read` — no auto-retry, matches the overview hook.
 */

'use client';

import { useQuery } from '@tanstack/react-query';
import type { IntegrationProvider, ProviderConfigResponse } from '@payezy/contracts';

import { fetchProviderConfig } from '../api/integrations';
import { useAuthStore } from '../stores/authStore';
import type { ApiError } from '../types';

export function useIntegrationConfig(provider: IntegrationProvider | null) {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery<ProviderConfigResponse>({
    queryKey: ['integrations', 'config', tenantId, provider],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      if (!provider) throw new Error('No provider key');
      return fetchProviderConfig(tenantId, provider);
    },
    enabled: !!tenantId && !!provider,
    retry: (failureCount, err) => {
      const code = (err as Partial<ApiError>)?.statusCode;
      // 404 is a state the UI handles (no row yet) — surface immediately.
      if (code === 403 || code === 401 || code === 404) return false;
      return failureCount < 3;
    },
  });
}
