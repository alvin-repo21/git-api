'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { deleteTag } from '../api/applicants';

export function useDeleteTag() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (tagId) => {
      if (!tenantId) throw new Error('No tenantId');
      return deleteTag(tenantId, tagId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tags', tenantId] });
      void queryClient.invalidateQueries({ queryKey: ['applicant-detail'] });
      void queryClient.invalidateQueries({ queryKey: ['applicants'] });
    },
  });
}
