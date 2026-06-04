'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { moveCandidateToStage } from '../api/candidates';
import type { ApplicantDetailResponse } from '../api/applicants';

// Maps UI lowercase stage names → API uppercase stage values
// PE-310 canonical universal pipeline.
const STAGE_MAP: Record<string, string> = {
  new:                'APPLIED',
  applied:            'APPLIED',
  screening:          'SCREENING',
  sent_to_client:     'SENT_TO_CLIENT',
  interview:          'INTERVIEW',
  reference_check:    'REFERENCE_CHECK',
  training:           'TRAINING',
  dbs:                'DBS',
  stage_2_compliance: 'STAGE_2_COMPLIANCE',
  client_interview:   'CLIENT_INTERVIEW',
  offer:              'OFFER',
  hired:              'HIRED',
  rejected:           'REJECTED',
  withdrawn:          'WITHDRAWN',
};

const STAGE_LABELS: Record<string, string> = {
  new:                'Applied',
  applied:            'Applied',
  screening:          'Screening',
  sent_to_client:     'Sent to Client',
  interview:          'Interview',
  reference_check:    'Reference Check',
  training:           'Training',
  dbs:                'DBS',
  stage_2_compliance: 'Stage 2 Compliance',
  client_interview:   'Client Interview',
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
  // PE-373: Interview scorecard entry guard on the INTERVIEW → REFERENCE_CHECK
  // transition. PayEzyExceptionFilter strips the custom error.code (always
  // surfaces as UNPROCESSABLE_ENTITY), so we match by message substring.
  if (lower.includes('no interview scorecards exist')) {
    return 'Cannot move past Interview — no interview scorecards exist for this application yet';
  }
  if (lower.includes('scorecard') && lower.includes('pending')) {
    return 'Cannot move past Interview — interviewer scorecards still pending';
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
    onSuccess: (_data, { stage, applicationId }) => {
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
      queryClient.invalidateQueries({ queryKey: ['applicant-detail', tenantId, applicationId] });
      addToast({ type: 'success', title: `Stage updated to ${toStageLabel(stage)}` });
    },
    onError: (error) => {
      addToast({ type: 'error', title: parseErrorToast(error) });
    },
  });
}
