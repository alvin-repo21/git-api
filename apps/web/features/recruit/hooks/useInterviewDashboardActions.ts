'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchInterviewDashboardActions } from '../api/interviews';

export function useInterviewDashboardActions() {
  const tenantId = useAuthStore((state) => state.activeTenantId);

  return useQuery({
    queryKey: ['interviews', 'dashboard-actions', tenantId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchInterviewDashboardActions(tenantId);
    },
    enabled: !!tenantId,
    staleTime: 30_000,
    gcTime: 300_000,
  });
}
