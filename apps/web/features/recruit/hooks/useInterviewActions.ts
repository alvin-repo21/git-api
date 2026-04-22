'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchInterviewActions } from '../api/interviews';

export function useInterviewActions() {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['interview-actions', tenantId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchInterviewActions(tenantId);
    },
    enabled: !!tenantId,
    staleTime: 30_000,
  });
}
