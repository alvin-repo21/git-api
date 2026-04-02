'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { fetchTags } from '../api/applicants';

export function useTags() {
  const tenantId = useAuthStore((state) => state.activeTenantId);

  return useQuery({
    queryKey: ['tags', tenantId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchTags(tenantId);
    },
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
}
