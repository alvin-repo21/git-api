'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { fetchJobStats } from '../api/jobs';

export function useJobStats() {
  const tenantId = useAuthStore((state) => state.activeTenantId);

  return useQuery({
    queryKey: ['jobStats', tenantId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchJobStats(tenantId);
    },
    enabled: !!tenantId,
    staleTime: 30_000,
    retry: 1,
  });
}
