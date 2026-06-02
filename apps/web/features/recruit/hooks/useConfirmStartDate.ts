'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ConfirmStartDate } from '@payezy/contracts';
import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { confirmStartDate } from '../api/offers';

export function useConfirmStartDate(offerId: string) {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation({
    mutationFn: (body: ConfirmStartDate) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return confirmStartDate(tenantId, offerId, body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['offer', tenantId, offerId] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard', tenantId] });
      addToast({ type: 'success', title: 'Start date confirmed' });
    },
    onError: (e: Error) =>
      addToast({ type: 'error', title: e.message || 'Failed to confirm start date' }),
  });
}
