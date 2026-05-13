'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { createTag } from '../api/applicants';
import type { CreateTagPayload } from '../api/applicants';
import type { TagResponse } from '@payezy/contracts';

export function useCreateTag() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();

  return useMutation<TagResponse, Error, CreateTagPayload>({
    mutationFn: (payload) => {
      if (!tenantId) throw new Error('No tenantId');
      return createTag(tenantId, payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tags', tenantId] });
    },
  });
}
