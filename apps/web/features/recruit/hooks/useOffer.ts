'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchOffer } from '../api/offers';

export function useOffer(id: string) {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['offer', tenantId, id],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchOffer(tenantId, id);
    },
    enabled: !!tenantId && !!id,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
}
