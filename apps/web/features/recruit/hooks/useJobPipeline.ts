'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { fetchJobApplicants } from '../api/jobs';

// Display config for each pipeline stage (order matters for funnel)
export const PIPELINE_STAGE_CONFIG: {
  key: string;
  label: string;
  hex: string;
  border: string;
  bg: string;
}[] = [
  { key: 'APPLIED',            label: 'Applied',           hex: '#7c6ff7', border: 'border-2 border-[rgba(99,102,241,0.15)]', bg: 'bg-[#f5f3ff]' },
  { key: 'SCREENING',          label: 'Screening',          hex: '#8b5cf6', border: 'border-2 border-[#ede9fe]',                bg: 'bg-[#f5f3ff]' },
  { key: 'ASSESSMENT',         label: 'Assessment',         hex: '#a78bfa', border: 'border-2 border-[#ede9fe]',                bg: 'bg-[#faf5ff]' },
  { key: 'PANEL_INTERVIEW',    label: 'Panel Interview',    hex: '#f59e0b', border: 'border-2 border-[#fef3c7]',                bg: 'bg-[#fffbeb]' },
  { key: 'STAKEHOLDER_REVIEW', label: 'Stakeholder Review', hex: '#f97316', border: 'border-2 border-[#ffedd5]',                bg: 'bg-[#fff7ed]' },
  { key: 'REFERENCE_CHECK',    label: 'Reference Check',    hex: '#06b6d4', border: 'border-2 border-[#cffafe]',                bg: 'bg-[#ecfeff]' },
  { key: 'OFFER',              label: 'Offer',              hex: '#22c55e', border: 'border-2 border-[#dcfce7]',                bg: 'bg-[#f0fdf4]' },
  { key: 'HIRED',              label: 'Hired',              hex: '#16a34a', border: 'border-2 border-[#bbf7d0]',                bg: 'bg-[#f0fdf4]' },
];

export interface PipelineStageCount {
  key: string;
  label: string;
  count: number;
  hex: string;
  border: string;
  bg: string;
}

export function useJobPipeline(jobId: string) {
  const tenantId = useAuthStore((state) => state.activeTenantId);

  return useQuery({
    queryKey: ['job-pipeline', tenantId, jobId],
    queryFn: async () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      const result = await fetchJobApplicants(tenantId, jobId);
      const sc = result.data.stageCounts;

      const countMap: Record<string, number> = {
        APPLIED:            sc.APPLIED,
        SCREENING:          sc.SCREENING,
        ASSESSMENT:         sc.ASSESSMENT,
        PANEL_INTERVIEW:    sc.PANEL_INTERVIEW,
        STAKEHOLDER_REVIEW: sc.STAKEHOLDER_REVIEW,
        REFERENCE_CHECK:    sc.REFERENCE_CHECK,
        OFFER:              sc.OFFER,
        HIRED:              sc.HIRED,
      };

      const stages: PipelineStageCount[] = PIPELINE_STAGE_CONFIG.map((cfg) => ({
        ...cfg,
        count: countMap[cfg.key] ?? 0,
      }));

      return { stages, rejectedCount: sc.REJECTED, withdrawnCount: 0, total: result.data.meta.total };
    },
    enabled: !!tenantId && !!jobId,
    staleTime: 30_000,
  });
}
