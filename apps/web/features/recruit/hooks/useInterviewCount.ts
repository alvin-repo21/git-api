'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchInterviewCount } from '../api/interviews';

export function useInterviewCount(status?: string) {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['interview-count', tenantId, status],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchInterviewCount(tenantId, status);
    },
    enabled: !!tenantId,
    staleTime: 30_000,
  });
}
