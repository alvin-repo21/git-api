'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchInterviewOverview } from '../api/interviews';

export function useInterviewOverview() {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['interview-overview', tenantId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchInterviewOverview(tenantId);
    },
    enabled: !!tenantId,
    staleTime: 30_000,
  });
}
