'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { InterviewScheduleResponse } from '@payezy/contracts';

import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { completeInterview } from '../api/interviews';

interface ApiErrorResponse {
  error?: { code?: string };
}

function extractErrorCode(error: unknown): string | null {
  if (typeof error !== 'object' || error === null) return null;
  const maybeResponse = (error as { response?: unknown }).response;
  if (typeof maybeResponse !== 'object' || maybeResponse === null) return null;
  const code = (maybeResponse as ApiErrorResponse).error?.code;
  return typeof code === 'string' ? code : null;
}

/**
 * PE-206: Mutation hook to mark a SCHEDULED interview as COMPLETED.
 *
 * On success: shows a toast and invalidates every list/dashboard query that
 * depends on interview status, so the row leaves the SCHEDULED views and
 * appears under Pending Feedback.
 *
 * On 422: maps the backend error code to a clear user-facing message.
 */
export function useCompleteInterview() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation<InterviewScheduleResponse, unknown, string>({
    mutationFn: (interviewId) => {
      if (!tenantId) throw new Error('No active tenant');
      return completeInterview(tenantId, interviewId);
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
        title: 'Interview marked as completed',
        description: 'Interviewers have been reminded to submit scorecards.',
      });
    },
    onError: (error) => {
      const code = extractErrorCode(error);
      const title =
        code === 'INTERVIEW_ALREADY_COMPLETED'
          ? 'Interview is already marked completed'
          : code === 'INTERVIEW_CANCELLED'
            ? 'Interview was cancelled and cannot be completed'
            : code === 'INTERVIEW_NO_SHOW'
              ? 'Interview is marked as no-show'
              : code === 'SCORECARD_NOT_APPLICABLE'
                ? 'Calendar entries cannot be marked completed'
                : code === 'INTERVIEW_STATE_CHANGED'
                  ? 'Interview status changed — refresh and try again'
                  : 'Failed to mark interview as completed';
      addToast({ type: 'error', title });
    },
  });
}
