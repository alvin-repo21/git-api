'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { pauseJob, resumeJob, duplicateJob, closeJob, deleteJob, reopenJob } from '../api/jobs';
import type { JobPosting, PaginatedResponse } from '../types';

export function useJobActions() {
  const tenantId = useAuthStore((state) => state.activeTenantId);
  const queryClient = useQueryClient();
  const addToast = useUiStore((state) => state.addToast);

  function invalidateJobQueries(): void {
    queryClient.invalidateQueries({ queryKey: ['jobs'] });
    queryClient.invalidateQueries({ queryKey: ['job'] });
    queryClient.invalidateQueries({ queryKey: ['jobStats'] });
  }

  const pause = useMutation({
    mutationFn: (jobId: string) => {
      if (!tenantId) throw new Error('No tenantId');
      return pauseJob(tenantId, jobId);
    },
    onSuccess: () => {
      invalidateJobQueries();
      addToast({ type: 'success', title: 'Job paused successfully' });
    },
    onError: () => addToast({ type: 'error', title: 'Failed to pause job' }),
  });

  const resume = useMutation({
    mutationFn: (jobId: string) => {
      if (!tenantId) throw new Error('No tenantId');
      return resumeJob(tenantId, jobId);
    },
    onSuccess: () => {
      invalidateJobQueries();
      addToast({ type: 'success', title: 'Job resumed successfully' });
    },
    onError: () => addToast({ type: 'error', title: 'Failed to resume job' }),
  });

  const duplicate = useMutation({
    mutationFn: (jobId: string) => {
      if (!tenantId) throw new Error('No tenantId');
      return duplicateJob(tenantId, jobId);
    },
    onSuccess: () => {
      invalidateJobQueries();
      addToast({ type: 'success', title: 'Job duplicated as draft' });
    },
    onError: () => addToast({ type: 'error', title: 'Failed to duplicate job' }),
  });

  const close = useMutation({
    mutationFn: (jobId: string) => {
      if (!tenantId) throw new Error('No tenantId');
      return closeJob(tenantId, jobId);
    },
    onSuccess: () => {
      invalidateJobQueries();
      addToast({ type: 'success', title: 'Job closed' });
    },
    onError: () => addToast({ type: 'error', title: 'Failed to close job' }),
  });

  const remove = useMutation({
    mutationFn: (jobId: string) => {
      if (!tenantId) throw new Error('No tenantId');
      return deleteJob(tenantId, jobId);
    },
    onSuccess: () => {
      invalidateJobQueries();
      addToast({ type: 'success', title: 'Job deleted' });
    },
    onError: () => addToast({ type: 'error', title: 'Failed to delete job' }),
  });

  const reopen = useMutation({
    mutationFn: ({ jobId, headcount }: { jobId: string; headcount: number }) => {
      if (!tenantId) throw new Error('No tenantId');
      return reopenJob(tenantId, jobId, { headcount });
    },
    onSuccess: (updatedJob, { jobId }) => {
      queryClient.setQueriesData<PaginatedResponse<JobPosting>>(
        { queryKey: ['jobs'] },
        (old) => {
          if (!old) return old;
          return { ...old, data: old.data.map((j) => (j.id === jobId ? updatedJob : j)) };
        },
      );
      invalidateJobQueries();
      addToast({ type: 'success', title: 'Job reopened successfully.' });
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : 'Unable to reopen the job. Please try again.';
      addToast({ type: 'error', title: message });
    },
  });

  return { pause, resume, duplicate, close, remove, reopen };
}
