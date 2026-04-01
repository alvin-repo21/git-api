'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { apiClient } from '../api/client';

export function useJobApplicantsCount(jobId: string) {
  const tenantId = useAuthStore((state) => state.activeTenantId);

  return useQuery({
    queryKey: ['job-applicants-count', tenantId, jobId],
    queryFn: async () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      const envelope = await apiClient<{ success: boolean; data: { meta: { total: number } } }>(
        //   const result = await apiClient<{ data: unknown[]; meta: { total: number } }>(
        `/recruit/jobs/${jobId}/applicants?limit=1`,
        { tenantId },
      );
      return envelope.data.meta.total;
      //   return result.meta.total;
    },
    enabled: !!tenantId && !!jobId,
    staleTime: 30_000,
  });
}
