'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchOfferStats, type OfferStatsResponse } from '../api/offers';

export type { OfferStatsResponse };

export function useOfferStats() {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['offer-stats', tenantId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchOfferStats(tenantId);
    },
    enabled: !!tenantId,
    staleTime: 30_000,
  });
}
