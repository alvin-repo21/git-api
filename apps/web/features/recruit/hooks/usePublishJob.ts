'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { publishJob } from '../api/jobs';

export function usePublishJob() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: (jobId: string) => {
      if (!tenantId) throw new Error('No tenantId');
      return publishJob(tenantId, jobId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}
