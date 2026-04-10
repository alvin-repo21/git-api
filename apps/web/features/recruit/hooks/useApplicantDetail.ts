'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchApplicantDetail } from '../api/applicants';

export function useApplicantDetail(applicantId: string | null) {
  const tenantId = useAuthStore((s) => s.activeTenantId ?? '');
  return useQuery({
    queryKey: ['applicant-detail', tenantId, applicantId],
    queryFn: () => fetchApplicantDetail(tenantId, applicantId!),
    enabled: !!tenantId && !!applicantId,
    staleTime: 30_000,
  });
}
