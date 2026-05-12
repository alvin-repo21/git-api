'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchEmailTemplates } from '../api/offers';

export function useOfferEmailTemplates(enabled: boolean) {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['email-templates', tenantId, 'OFFER'],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchEmailTemplates(tenantId, 'OFFER');
    },
    enabled: enabled && !!tenantId,
    staleTime: 60_000,
  });
}
