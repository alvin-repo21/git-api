'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { fetchJob } from '../api/jobs';

export function useJob(jobId: string) {
  const tenantId = useAuthStore((state) => state.activeTenantId);

  return useQuery({
    queryKey: ['job', tenantId, jobId],
    queryFn: async () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      const data = await fetchJob(tenantId, jobId);
      console.log('[useJob] response:', data);
      return data;
    },
    enabled: !!tenantId && !!jobId,
    staleTime: 0,
    refetchOnMount: 'always',
  });
}
