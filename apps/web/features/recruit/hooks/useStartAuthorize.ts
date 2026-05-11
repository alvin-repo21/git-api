/**
 * useStartAuthorize — call /recruit/integrations/:provider/authorize and
 * return the provider authorize URL for the popup launcher (PE-261).
 *
 * Does NOT open the popup itself — that's the caller's job (see
 * useOAuthPopup). Separating them keeps the React Query mutation pure
 * (no DOM side effects) and lets the caller surface popup-blocked errors
 * via toast without a second mutation.
 */

'use client';

import { useMutation } from '@tanstack/react-query';
import type { AuthorizeUrlResponse, IntegrationProvider } from '@payezy/contracts';

import { startProviderAuthorize } from '../api/integrations';
import { useAuthStore } from '../stores/authStore';

export function useStartAuthorize() {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation<AuthorizeUrlResponse, unknown, IntegrationProvider>({
    mutationFn: (provider) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return startProviderAuthorize(tenantId, provider);
    },
  });
}
