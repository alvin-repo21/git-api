'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchOffers } from '../api/offers';

export function useOffers() {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['offers', tenantId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchOffers(tenantId);
    },
    enabled: !!tenantId,
    staleTime: 30_000,
  });
}
