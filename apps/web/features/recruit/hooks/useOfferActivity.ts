'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchOfferActivity } from '../api/offers';

export function useOfferActivity(id: string) {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['offer-activity', tenantId, id],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchOfferActivity(tenantId, id);
    },
    enabled: !!tenantId && !!id,
    staleTime: 30_000,
  });
}
