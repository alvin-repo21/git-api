'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { createCandidate } from '../api/candidates';
import { createApplication } from '../api/applications';
import type { AddCandidateFormValues } from '../schemas/add-candidate.schema';

/**
 * Orchestrates the 2-step "manually add a candidate" flow from the global Applicants page:
 *   1. POST /recruit/candidates  → creates the candidate record (with GDPR timestamp)
 *   2. POST /recruit/applications  → links the candidate to the selected job + stage
 *
 * On success the global applicants query is invalidated so the list refreshes immediately.
 */
export function useAddCandidate() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: async (values: AddCandidateFormValues) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');

      // Step 1 — create candidate
      const candidate = await createCandidate(tenantId, {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        ...(values.phone ? { phone: values.phone } : {}),
        ...(values.source ? { source: values.source } : {}),
        ...(values.currentTitle ? { title: values.currentTitle } : {}),
        ...(values.location ? { location: values.location } : {}),
        gdprConsentAt: new Date().toISOString(),
      });

      // Step 2 — create application linking candidate → job
      await createApplication(tenantId, {
        candidateId: candidate.id,
        jobPostingId: values.jobPostingId,
        status: values.stage,
        ...(values.source ? { source: values.source } : {}),
        ...(values.coverLetter ? { notes: values.coverLetter } : {}),
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['applicants'] });
    },
  });
}
