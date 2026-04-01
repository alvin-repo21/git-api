'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchJobApplicants } from '../api/jobs';

export function useJobApplicants(jobId: string, search?: string) {
  const tenantId = useAuthStore((s) => s.activeTenantId ?? '');
  return useQuery({
    queryKey: ['job-applicants', tenantId, jobId, search],
    queryFn: () => fetchJobApplicants(tenantId, jobId, search ? { search } : {}),
    enabled: !!tenantId && !!jobId,
    staleTime: 30_000,
  });
}
