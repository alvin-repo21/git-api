'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { deleteApplication } from '../api/applications';

export function useDeleteApplication() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation({
    mutationFn: (applicationId: string) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return deleteApplication(tenantId, applicationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applicants', tenantId] });
      queryClient.invalidateQueries({ queryKey: ['job-applicants', tenantId] });
      addToast({ type: 'success', title: 'Removed from job' });
    },
    onError: (err: Error) => {
      addToast({
        type: 'error',
        title: 'Cannot remove this application',
        description: err.message,
      });
    },
  });
}
