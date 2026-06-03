'use client';

import { useQuery } from '@tanstack/react-query';
import { APPLICATION_STATUS_LABELS } from '../lib/format';

import { useAuthStore } from '../stores/authStore';
import { fetchJobApplicants } from '../api/jobs';
import type { PipelineStageCount } from '../types';

// Display config for each pipeline stage (order matters for funnel)
// PE-310 universal 12-stage pipeline.
export const PIPELINE_STAGE_CONFIG: {
  key: string;
  label: string;
  hex: string;
  border: string;
  bg: string;
}[] = [
  {
    key: 'APPLIED',
    label: APPLICATION_STATUS_LABELS.APPLIED,
    hex: '#7c6ff7',
    border: 'border-2 border-[rgba(99,102,241,0.15)]',
    bg: 'bg-[#f5f3ff]',
  },
  {
    key: 'SCREENING',
    label: APPLICATION_STATUS_LABELS.SCREENING,
    hex: '#8b5cf6',
    border: 'border-2 border-[#ede9fe]',
    bg: 'bg-[#f5f3ff]',
  },
  {
    key: 'SENT_TO_CLIENT',
    label: APPLICATION_STATUS_LABELS.SENT_TO_CLIENT,
    hex: '#a78bfa',
    border: 'border-2 border-[#ede9fe]',
    bg: 'bg-[#faf5ff]',
  },
  {
    key: 'INTERVIEW',
    label: APPLICATION_STATUS_LABELS.INTERVIEW,
    hex: '#f59e0b',
    border: 'border-2 border-[#fef3c7]',
    bg: 'bg-[#fffbeb]',
  },
  {
    key: 'REFERENCE_CHECK',
    label: APPLICATION_STATUS_LABELS.REFERENCE_CHECK,
    hex: '#06b6d4',
    border: 'border-2 border-[#cffafe]',
    bg: 'bg-[#ecfeff]',
  },
  {
    key: 'TRAINING',
    label: APPLICATION_STATUS_LABELS.TRAINING,
    hex: '#0ea5e9',
    border: 'border-2 border-[#e0f2fe]',
    bg: 'bg-[#f0f9ff]',
  },
  {
    key: 'DBS',
    label: APPLICATION_STATUS_LABELS.DBS,
    hex: '#14b8a6',
    border: 'border-2 border-[#ccfbf1]',
    bg: 'bg-[#f0fdfa]',
  },
  {
    key: 'STAGE_2_COMPLIANCE',
    label: APPLICATION_STATUS_LABELS.STAGE_2_COMPLIANCE,
    hex: '#0d9488',
    border: 'border-2 border-[#ccfbf1]',
    bg: 'bg-[#f0fdfa]',
  },
  {
    key: 'CLIENT_INTERVIEW',
    label: APPLICATION_STATUS_LABELS.CLIENT_INTERVIEW,
    hex: '#f97316',
    border: 'border-2 border-[#ffedd5]',
    bg: 'bg-[#fff7ed]',
  },
  {
    key: 'OFFER',
    label: APPLICATION_STATUS_LABELS.OFFER,
    hex: '#22c55e',
    border: 'border-2 border-[#dcfce7]',
    bg: 'bg-[#f0fdf4]',
  },
  {
    key: 'HIRED',
    label: APPLICATION_STATUS_LABELS.HIRED,
    hex: '#16a34a',
    border: 'border-2 border-[#bbf7d0]',
    bg: 'bg-[#f0fdf4]',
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
