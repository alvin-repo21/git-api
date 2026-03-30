'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { fetchJobs } from '../api/jobs';
import type { FetchJobsParams } from '../api/jobs';

interface UseJobsOptions extends FetchJobsParams {
  enabled?: boolean | undefined;
}

export function useJobs({
  search,
  status,
  departmentId,
  location,
  sort,
  page = 1,
  limit = 25,
  enabled = true,
}: UseJobsOptions = {}) {
  const tenantId = useAuthStore((state) => state.activeTenantId);

  return useQuery({
    queryKey: ['jobs', tenantId, { search, status, departmentId, location, sort }, page, limit],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchJobs(tenantId, { search, status, departmentId, location, sort, page, limit });
    },
    enabled: enabled && !!tenantId,
  });
}
