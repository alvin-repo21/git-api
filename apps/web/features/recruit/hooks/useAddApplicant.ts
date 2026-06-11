'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { createCandidate, lookupCandidatesByEmail, uploadCandidateCv } from '../api/candidates';
import { createApplication } from '../api/applications';
import { addApplicationTag } from '../api/applicants';
import type { AddApplicantFormValues } from '../schemas/add-applicant.schema';

/**
 * Orchestrates the multi-step "manually add an applicant" flow from the global
 * Applicants page (PE-191):
 *   1. POST /recruit/candidates             → creates the candidate (with GDPR
 *      timestamp + free-text cover letter)
 *   2. POST /recruit/candidates/:id/cv      → uploads CV file (only if attached;
 *      sequential because we need the new candidate id)
 *   3. POST /recruit/applications           → links the candidate to the
 *      selected job + stage
 *   4. POST /recruit/applicants/:id/tags    → attaches selected tags to the
 *      application (only if any were chosen; best-effort, non-fatal)
 *
 * Failure handling for step 2: keep the candidate, surface a toast prompting a
 * retry from the Applicant Detail page, and continue to step 3. The CV is
 * optional in the AC, so we don't roll back the candidate on upload failure.
 *
 * On success the global applicants query is invalidated so the list refreshes.
 */
export function useAddApplicant() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const addToast = useUiStore((s) => s.addToast);

  return useMutation({
    mutationFn: async (values: AddApplicantFormValues) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');

      // Step 0 — look up existing candidate by email to avoid duplicate records
      const lookup = await lookupCandidatesByEmail(tenantId, values.email, 1);
      const existing = lookup.results.find(
        (r) => r.email.toLowerCase() === values.email.toLowerCase(),
      );

      // Step 1 — create candidate only when no exact-email match exists
      const candidateId = existing
        ? existing.id
        : (
            await createCandidate(tenantId, {
              firstName: values.firstName,
              lastName: values.lastName,
              ...(values.middleName ? { middleName: values.middleName } : {}),
              email: values.email,
              ...(values.phone ? { phone: values.phone } : {}),
              ...(values.source ? { source: values.source } : {}),
              ...(values.currentTitle ? { title: values.currentTitle } : {}),
              addressLine1: values.addressLine1,
              ...(values.addressLine2 ? { addressLine2: values.addressLine2 } : {}),
              town: values.town,
              ...(values.county ? { county: values.county } : {}),
              postcode: values.postcode,
              employmentPreference: values.employmentPreference,
              ...(values.coverLetter ? { coverLetterText: values.coverLetter } : {}),
              gdprConsentAt: new Date().toISOString(),
            })
          ).id;

      // Step 2 — upload CV if attached (best-effort — failure is non-fatal)
      if (values.cv instanceof File) {
        try {
          await uploadCandidateCv(tenantId, candidateId, values.cv);
        } catch (err) {
          const description =
            err instanceof Error
              ? err.message
              : typeof err === 'object' && err !== null && 'message' in err
                ? String((err as { message?: unknown }).message)
                : 'Open the applicant and retry the upload.';
          addToast({
            type: 'error',
            title: 'CV upload failed',
            description,
          });
        }
      }

      // Step 3 — create application linking candidate → job
      const application = await createApplication(tenantId, {
        candidateId,
        jobPostingId: values.jobPostingId,
        status: values.stage,
        ...(values.source ? { source: values.source } : {}),
      });

      // Step 4 — attach tags to the application (best-effort — failure is non-fatal)
      if (values.tagIds.length > 0) {
        try {
          await addApplicationTag(tenantId, application.id, { tagIds: values.tagIds });
        } catch {
          addToast({ type: 'error', title: 'Tags could not be saved', description: 'Open the applicant to add tags manually.' });
        }
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['applicants', tenantId] });
      void queryClient.invalidateQueries({ queryKey: ['job-applicants', tenantId] });
      addToast({ type: 'success', title: 'Applicant added' });
    },
  });
}
