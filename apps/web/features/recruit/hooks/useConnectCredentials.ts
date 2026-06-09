/**
 * useConnectCredentials — POST /recruit/integrations/:provider/credentials and
 * invalidate the overview cache on success (PE-279).
 *
 * The credentials-paste counterpart to the OAuth popup connect flow. The drawer
 * surfaces 400 (invalid) / 409 (already connected) inline; this hook just wires
 * the mutation and refreshes the overview so the card flips to CONNECTED.
 */

'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CredentialsConnectResponse, IntegrationProvider } from '@payezy/contracts';

import { connectProviderCredentials } from '../api/integrations';
import { useAuthStore } from '../stores/authStore';

export interface ConnectCredentialsVars {
  provider: IntegrationProvider;
  credentials: Record<string, string>;
}

export function useConnectCredentials() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();

  return useMutation<CredentialsConnectResponse, unknown, ConnectCredentialsVars>({
    mutationFn: ({ provider, credentials }) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return connectProviderCredentials(tenantId, provider, credentials);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['integrations', 'overview', tenantId] });
    },
  });
}
