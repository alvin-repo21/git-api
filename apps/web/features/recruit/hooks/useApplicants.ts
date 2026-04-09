'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { fetchApplicants, type FetchApplicantsParams } from '../api/applicants';

export function useApplicants(params: FetchApplicantsParams = {}) {
  const tenantId = useAuthStore((state) => state.activeTenantId);

  return useQuery({
    queryKey: [
      'applicants',
      tenantId,
      {
        search: params.search,
        stage: params.stage,
        sourceId: params.sourceId,
        departmentId: params.departmentId,
        jobPostingId: params.jobPostingId,
        tagIds: params.tagIds,
        starred: params.starred,
        sort: params.sort,
      },
      params.page,
      params.limit,
    ],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchApplicants(tenantId, params);
    },
    enabled: !!tenantId,
  });
}
