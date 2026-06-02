'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { createJob } from '../api/jobs';

export function useCreateJob() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: (data: Parameters<typeof createJob>[1]) => {
      if (!tenantId) throw new Error('No tenantId');
      return createJob(tenantId, data);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['jobs'] });
      // PE-366 — also invalidate the detail cache so the edit route refetches
      // fresh data on the return trip instead of showing a stale snapshot.
      void queryClient.invalidateQueries({ queryKey: ['job'] });
    },
  });
}
