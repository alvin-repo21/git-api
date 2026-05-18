'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { approveOffer } from '../api/offers';
import type { OfferLetterResponse } from '@payezy/contracts';

export function useApproveOffer() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation<OfferLetterResponse, Error, string>({
    mutationFn: (offerId) => {
      if (!tenantId) throw new Error('No tenantId');
      return approveOffer(tenantId, offerId, {});
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['offers'] });
      addToast({ type: 'success', title: 'Offer approved' });
    },
    onError: () => {
      addToast({ type: 'error', title: 'Failed to approve offer' });
    },
  });
}
