'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchInterviewSchedule } from '../api/interviews';

export function useInterviewSchedule() {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['interview-schedule', tenantId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchInterviewSchedule(tenantId);
    },
    enabled: !!tenantId,
    staleTime: 30_000,
  });
}
