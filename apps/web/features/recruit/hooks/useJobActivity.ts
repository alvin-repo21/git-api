'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchJobActivity } from '../api/jobs';

export function useJobActivity(jobId: string) {
  const tenantId = useAuthStore((s) => s.activeTenantId ?? '');
  return useQuery({
    queryKey: ['job-activity', tenantId, jobId],
    queryFn: () => fetchJobActivity(tenantId, jobId),
    enabled: !!tenantId && !!jobId,
    staleTime: 30_000,
  });
}
