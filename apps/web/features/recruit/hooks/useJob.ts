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
      return fetchJob(tenantId, jobId);
    },
    enabled: !!tenantId && !!jobId,
    staleTime: 30_000,
  });
}

/** Edit page variant — bypasses cache so the wizard always loads the
 *  latest persisted draft, not a stale read-only snapshot. */
export function useJobForEdit(jobId: string) {
  const tenantId = useAuthStore((state) => state.activeTenantId);

  return useQuery({
    queryKey: ['job', tenantId, jobId],
    queryFn: async () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchJob(tenantId, jobId);
    },
    enabled: !!tenantId && !!jobId,
    staleTime: 0,
    refetchOnMount: 'always',
  });
}
