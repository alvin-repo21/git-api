'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchOffers } from '../api/offers';

interface OfferFilters {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export function useOffers(filters: OfferFilters = {}) {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['offers', tenantId, filters],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchOffers(tenantId, filters);
    },
    enabled: !!tenantId,
    staleTime: 30_000,
  });
}
