'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { InterviewScheduleResponse } from '@payezy/contracts';

import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { rescheduleInterview, type RescheduleInterviewBody } from '../api/interviews';

interface ApiErrorShape {
  statusCode?: number;
  code?: string;
}

function asApiError(error: unknown): ApiErrorShape {
  return typeof error === 'object' && error !== null ? (error as ApiErrorShape) : {};
}

interface RescheduleArgs {
  interviewId: string;
  body: RescheduleInterviewBody;
}

/**
 * PE-369: Mutation hook to reschedule a SCHEDULED interview (PUT new timing).
 *
 * On success: toast + invalidate every list/dashboard query that depends on the
 * schedule, so the row reflects the new time. The backend cascades the new time
 * to connected calendar/video integrations.
 */
export function useRescheduleInterview() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation<InterviewScheduleResponse, unknown, RescheduleArgs>({
    mutationFn: ({ interviewId, body }) => {
      if (!tenantId) throw new Error('No active tenant');
      return rescheduleInterview(tenantId, interviewId, body);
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
        title: 'Interview rescheduled',
        description: 'Connected calendars and meetings have been updated.',
      });
    },
    onError: (error) => {
      const { statusCode, code } = asApiError(error);
      // PE-341: time-slot conflicts (409) carry a specific backend message and are
      // shown inline in the reschedule dialog, not as a toast — skip the toast here.
      if (statusCode === 409) return;
      const title =
        statusCode === 403
          ? "You don't have permission to reschedule interviews"
          : statusCode === 404
            ? 'Interview no longer exists — refresh and try again'
            : code === 'INTERVIEW_CANCELLED' || code === 'INTERVIEW_ALREADY_COMPLETED'
              ? 'Interview status changed — refresh and try again'
              : 'Failed to reschedule interview';
      addToast({ type: 'error', title });
    },
  });
}
