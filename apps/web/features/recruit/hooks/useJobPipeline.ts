'use client';

import { useQuery } from '@tanstack/react-query';
import { APPLICATION_STATUS_LABELS } from '../lib/format';

import { useAuthStore } from '../stores/authStore';
import { fetchJobApplicants } from '../api/jobs';
import { STAGE_COLOURS } from '../lib/stageColours';
import type { PipelineStageCount } from '../types';

const c = STAGE_COLOURS;

// Display config for each pipeline stage (order matters for funnel)
// PE-310 universal 12-stage pipeline.
// hex values sourced from lib/stageColours — the border/bg opacity variants are per-stage intentional.
export const PIPELINE_STAGE_CONFIG: {
  key: string;
  label: string;
  hex: string;
  border: string;
  bg: string;
}[] = [
  {
    key: 'APPLIED',
    label: 'Applied',
    hex: c.applied,
    border: 'border-2 border-[rgba(99,102,241,0.2)]',
    bg: 'bg-[rgba(99,102,241,0.08)]',
  },
  {
    key: 'SCREENING',
    label: 'Screening',
    hex: c.screening,
    border: 'border-2 border-[rgba(99,102,241,0.25)]',
    bg: 'bg-[rgba(99,102,241,0.12)]',
  },
  {
    key: 'SENT_TO_CLIENT',
    label: 'Sent to Client',
    hex: c.sent_to_client,
    border: 'border-2 border-[rgba(167,139,250,0.25)]',
    bg: 'bg-[rgba(167,139,250,0.1)]',
  },
  {
    key: 'INTERVIEW',
    label: 'Interview',
    hex: c.interview,
    border: 'border-2 border-[rgba(14,165,233,0.2)]',
    bg: 'bg-[rgba(14,165,233,0.08)]',
  },
  {
    key: 'REFERENCE_CHECK',
    label: 'Reference Check',
    hex: c.reference_check,
    border: 'border-2 border-[rgba(245,158,11,0.15)]',
    bg: 'bg-[rgba(245,158,11,0.06)]',
  },
  {
    key: 'TRAINING',
    label: 'Training',
    hex: c.training,
    border: 'border-2 border-[rgba(245,158,11,0.25)]',
    bg: 'bg-[rgba(245,158,11,0.1)]',
  },
  {
    key: 'DBS',
    label: 'DBS',
    hex: c.dbs,
    border: 'border-2 border-[rgba(245,158,11,0.35)]',
    bg: 'bg-[rgba(245,158,11,0.14)]',
  },
  {
    key: 'STAGE_2_COMPLIANCE',
    label: 'Stage 2 Compliance',
    hex: c.stage_2_compliance,
    border: 'border-2 border-[rgba(245,158,11,0.45)]',
    bg: 'bg-[rgba(245,158,11,0.18)]',
  },
  {
    key: 'CLIENT_INTERVIEW',
    label: 'Client Interview',
    hex: c.client_interview,
    border: 'border-2 border-[rgba(14,165,233,0.35)]',
    bg: 'bg-[rgba(14,165,233,0.14)]',
  },
  {
    key: 'OFFER',
    label: 'Offer',
    hex: c.offer,
    border: 'border-2 border-[rgba(34,197,94,0.25)]',
    bg: 'bg-[rgba(34,197,94,0.1)]',
  },
  {
    key: 'HIRED',
    label: 'Hired',
    hex: c.hired,
    border: 'border-2 border-[rgba(34,197,94,0.35)]',
    bg: 'bg-[rgba(34,197,94,0.14)]',
  },
];

export function useJobPipeline(jobId: string) {
  const tenantId = useAuthStore((state) => state.activeTenantId);

  return useQuery({
    queryKey: ['job-pipeline', tenantId, jobId],
    queryFn: async () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      const result = await fetchJobApplicants(tenantId, jobId);
      const sc = result.stageCounts;

      const countMap: Record<string, number> = {
        APPLIED: sc.APPLIED,
        SCREENING: sc.SCREENING,
        SENT_TO_CLIENT: sc.SENT_TO_CLIENT,
        INTERVIEW: sc.INTERVIEW,
        REFERENCE_CHECK: sc.REFERENCE_CHECK,
        TRAINING: sc.TRAINING,
        DBS: sc.DBS,
        STAGE_2_COMPLIANCE: sc.STAGE_2_COMPLIANCE,
        CLIENT_INTERVIEW: sc.CLIENT_INTERVIEW,
        OFFER: sc.OFFER,
        HIRED: sc.HIRED,
      };

      const stages: PipelineStageCount[] = PIPELINE_STAGE_CONFIG.map((cfg) => ({
        ...cfg,
        count: countMap[cfg.key] ?? 0,
      }));

      return { stages, rejectedCount: sc.REJECTED, withdrawnCount: 0, total: result.meta.total };
    },
    enabled: !!tenantId && !!jobId,
    staleTime: 30_000,
  });
}
