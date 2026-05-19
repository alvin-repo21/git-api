'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { moveCandidateToStage } from '../api/candidates';
import type { ApplicantDetailResponse } from '../api/applicants';

// Maps UI lowercase stage names → API uppercase stage values
const STAGE_MAP: Record<string, string> = {
  new:                'APPLIED',
  applied:            'APPLIED',
  screening:          'SCREENING',
  assessment:         'ASSESSMENT',
  interview:          'PANEL_INTERVIEW',
  panel_interview:    'PANEL_INTERVIEW',
  stakeholder_review: 'STAKEHOLDER_REVIEW',
  reference_check:    'REFERENCE_CHECK',
  offer:              'OFFER',
  hired:              'HIRED',
  rejected:           'REJECTED',
  withdrawn:          'WITHDRAWN',
};

const STAGE_LABELS: Record<string, string> = {
  new:                'Applied',
  applied:            'Applied',
  screening:          'Screening',
  assessment:         'Assessment',
  interview:          'Panel Interview',
  panel_interview:    'Panel Interview',
  stakeholder_review: 'Stakeholder Review',
  reference_check:    'Reference Check',
  offer:              'Offer',
  hired:              'Hired',
  rejected:           'Rejected',
  withdrawn:          'Withdrawn',
};

export interface MoveStageInput {
  candidateId: string;
  applicationId: string;
  stage: string;  // UI lowercase stage name
  notes?: string;
}

function toApiStage(uiStage: string): string {
  return STAGE_MAP[uiStage.toLowerCase()] ?? uiStage.toUpperCase();
}

function toStageLabel(uiStage: string): string {
  return STAGE_LABELS[uiStage.toLowerCase()] ?? uiStage;
}

function parseErrorToast(error: unknown): string {
  // The API client (features/recruit/api/client.ts) throws a plain object of
  // shape `{ statusCode, code, message }` rather than an `Error` instance, so
  // we have to read .message directly off the object — `error instanceof Error`
  // is false for that shape and `String(error)` collapses to "[object Object]",
  // which then matches none of the patterns below.
  const msg =
    typeof error === 'object' && error !== null && 'message' in error
      ? String((error as { message?: unknown }).message ?? '')
      : error instanceof Error
        ? error.message
        : String(error);
  const lower = msg.toLowerCase();

  if (msg.includes('403') || lower.includes('terminal')) {
    return 'Cannot move stage — application is in a terminal state';
  }
  if (lower.includes('no accepted offer')) {
    return 'Cannot move to Hired: no accepted offer exists';
  }
  // PE-205: Stakeholder Review entry guard surfaces two distinct error messages.
  if (lower.includes('no panel interview scorecards')) {
    return 'Cannot move to Stakeholder Review — no interview scorecards exist for this application yet';
  }
  if (lower.includes('scorecard') && lower.includes('pending')) {
    return 'Cannot move to Stakeholder Review — interviewer scorecards still pending';
  }
  if (msg.includes('404') || lower.includes('not found')) {
    return 'Candidate or application not found';
  }
  return 'Failed to move stage';
}

export function useMoveStage() {
  const tenantId = useAuthStore((state) => state.activeTenantId);
  const queryClient = useQueryClient();
  const addToast = useUiStore((state) => state.addToast);

  return useMutation({
    mutationFn: ({ candidateId, applicationId, stage, notes }: MoveStageInput) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return moveCandidateToStage(tenantId, candidateId, {
        applicationId,
        stage: toApiStage(stage),
        ...(notes !== undefined ? { notes } : {}),
      });
    },
    onSuccess: (_data, { stage }) => {
      const upperStage = toApiStage(stage);
      queryClient.setQueriesData<ApplicantDetailResponse>(
        { queryKey: ['applicant-detail'] },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            application: { ...old.application, status: upperStage as ApplicantDetailResponse['application']['status'] },
          };
        },
      );
      queryClient.invalidateQueries({ queryKey: ['job-applicants'] });
      queryClient.invalidateQueries({ queryKey: ['applicants'] });
      addToast({ type: 'success', title: `Stage updated to ${toStageLabel(stage)}` });
    },
    onError: (error) => {
      addToast({ type: 'error', title: parseErrorToast(error) });
    },
  });
}
