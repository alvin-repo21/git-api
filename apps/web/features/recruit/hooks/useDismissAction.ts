'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { DismissActionRequest } from '@payezy/contracts';

import { dismissAction } from '../api/dashboard';
import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';

/**
 * PE-305 — snooze a per-row Your Actions item for 24 hours.
 *
 * On success: invalidates the dashboard query so the dismissed row vanishes
 * immediately. On failure: shows an error toast; the row stays visible.
 */
export function useDismissAction() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation<void, Error, DismissActionRequest>({
    mutationFn: (body) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return dismissAction(tenantId, body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: () => {
      addToast({
        type: 'error',
        title: 'Could not dismiss action',
        description: 'Try again in a moment.',
      });
    },
  });
}
