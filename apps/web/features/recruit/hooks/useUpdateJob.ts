'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { updateJob } from '../api/jobs';

export function useUpdateJob() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: ({ jobId, data }: { jobId: string; data: Parameters<typeof updateJob>[2] }) => {
      if (!tenantId) throw new Error('No tenantId');
      return updateJob(tenantId, jobId, data);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}
