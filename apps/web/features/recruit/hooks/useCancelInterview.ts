'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { cancelInterview } from '../api/interviews';

interface ApiErrorShape {
  statusCode?: number;
  code?: string;
}

function asApiError(error: unknown): ApiErrorShape {
  return typeof error === 'object' && error !== null ? (error as ApiErrorShape) : {};
}

/**
 * PE-369: Mutation hook to soft-cancel a SCHEDULED interview (DELETE -> 204).
 *
 * On success: toast + invalidate every list/dashboard query that depends on
 * interview status, so the row leaves the SCHEDULED views and shows as Cancelled.
 * The backend cascades the cancellation to connected calendar/video integrations.
 */
export function useCancelInterview() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation<void, unknown, string>({
    mutationFn: (interviewId) => {
      if (!tenantId) throw new Error('No active tenant');
      return cancelInterview(tenantId, interviewId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['all-interviews'] });
      void queryClient.invalidateQueries({ queryKey: ['interview-schedule'] });
      void queryClient.invalidateQueries({ queryKey: ['interview-actions'] });
      void queryClient.invalidateQueries({ queryKey: ['interview-overview'] });
      void queryClient.invalidateQueries({ queryKey: ['interviews'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Interview cancelled',
        description: 'Connected calendars and meetings have been updated.',
      });
    },
    onError: (error) => {
      const { statusCode } = asApiError(error);
      const title =
        statusCode === 403
          ? "You don't have permission to cancel interviews"
          : statusCode === 404
            ? 'Interview no longer exists — refresh and try again'
            : 'Failed to cancel interview';
      addToast({ type: 'error', title });
    },
  });
}
