'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchJobApplicants } from '../api/jobs';

export function useJobApplicants(jobId: string, search?: string) {
  return useQuery({
    queryKey: ['job-applicants', jobId, search],
    queryFn: () => fetchJobApplicants(jobId, { search: search || undefined }),
    enabled: !!jobId,
    staleTime: 30_000,
  });
}
