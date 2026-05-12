/**
 * useUpdateIntegrationConfig — PUT a provider's config, invalidate both the
 * per-provider config cache and the tenant overview (PE-261).
 *
 * The backend validates the body against the same Zod schema the UI form
 * uses; on schema failure we get 400 — the form's resolver should have
 * caught it client-side, but defence-in-depth is cheap.
 */

'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { IntegrationProvider, ProviderConfigResponse } from '@payezy/contracts';

import { updateProviderConfig } from '../api/integrations';
import { useAuthStore } from '../stores/authStore';

export interface UpdateConfigVars {
  provider: IntegrationProvider;
  config: unknown;
}

export function useUpdateIntegrationConfig() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();

  return useMutation<ProviderConfigResponse, unknown, UpdateConfigVars>({
    mutationFn: ({ provider, config }) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return updateProviderConfig(tenantId, provider, config);
    },
    onSuccess: (_data, vars) => {
      void queryClient.invalidateQueries({
        queryKey: ['integrations', 'config', tenantId, vars.provider],
      });
      void queryClient.invalidateQueries({ queryKey: ['integrations', 'overview', tenantId] });
    },
  });
}
