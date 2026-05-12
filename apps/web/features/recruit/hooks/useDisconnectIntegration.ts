/**
 * useDisconnectIntegration — POST /recruit/integrations/:provider/disconnect
 * and invalidate the overview cache on success (PE-261).
 *
 * Backend tolerates remote-revoke failure (logs at WARN, marks DISCONNECTED
 * locally either way). The frontend sees 204 on success, plain Error on
 * non-2xx. Either way we invalidate the overview so the card flips state.
 */

'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { IntegrationProvider } from '@payezy/contracts';

import { disconnectProvider } from '../api/integrations';
import { useAuthStore } from '../stores/authStore';

export function useDisconnectIntegration() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();

  return useMutation<void, unknown, IntegrationProvider>({
    mutationFn: (provider) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return disconnectProvider(tenantId, provider);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['integrations', 'overview', tenantId] });
    },
  });
}
