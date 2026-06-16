'use client';

import { useMutation } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import {
  generateJobDescription,
  type GenerateJobDescriptionPayload,
  type GenerateJobDescriptionResult,
} from '../api/jobs';

/**
 * PE-401: calls POST /recruit/jobs/generate-description to AI-generate a job
 * description from the wizard's structured fields. The caller sanitises the
 * returned HTML before inserting it into the editor.
 */
export function useGenerateJobDescription() {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation<GenerateJobDescriptionResult, Error, GenerateJobDescriptionPayload>({
    mutationFn: (payload) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return generateJobDescription(tenantId, payload);
    },
  });
}
