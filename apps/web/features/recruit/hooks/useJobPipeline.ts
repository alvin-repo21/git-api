'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { fetchApplications } from '../api/applications';

// Display config for each pipeline stage (order matters for funnel)
export const PIPELINE_STAGE_CONFIG: {
  key: string;
  label: string;
  color: string;
  border: string;
  bg: string;
}[] = [
  {
    key: 'applied',
    label: 'Applied',
    color: 'bg-[#7c6ff7]',
    border: 'border-2 border-[rgba(99,102,241,0.125)]',
    bg: 'bg-[#f5f3ff]',
  },
  {
    key: 'screening',
    label: 'Screening',
    color: 'bg-[#8b5cf6]',
    border: 'border-2 border-[#ede9fe]',
    bg: 'bg-[#f5f3ff]',
  },
  {
    key: 'interview',
    label: 'Interview',
    color: 'bg-[#f59e0b]',
    border: 'border-2 border-[#fef3c7]',
    bg: 'bg-[#fffbeb]',
  },
  {
    key: 'offer',
    label: 'Offer',
    color: 'bg-[#22c55e]',
    border: 'border-2 border-[#dcfce7]',
    bg: 'bg-[#f0fdf4]',
  },
  {
    key: 'hired',
    label: 'Hired',
    color: 'bg-[#16a34a]',
    border: 'border-2 border-[#bbf7d0]',
    bg: 'bg-[#f0fdf4]',
  },
];

export interface PipelineStageCount {
  key: string;
  label: string;
  count: number;
  color: string;
  border: string;
  bg: string;
}

export function useJobPipeline(jobId: string) {
  const tenantId = useAuthStore((state) => state.activeTenantId);

  return useQuery({
    queryKey: ['job-pipeline', tenantId, jobId],
    queryFn: async () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      const result = await fetchApplications(tenantId, jobId);

      // Count per stage (stage field is lowercase from API, e.g. 'screening', 'new')
      const countMap: Record<string, number> = {};
      for (const app of result.data) {
        const key = app.stage.toLowerCase();
        countMap[key] = (countMap[key] ?? 0) + 1;
      }

      const stages: PipelineStageCount[] = PIPELINE_STAGE_CONFIG.map((cfg) => ({
        ...cfg,
        count: countMap[cfg.key] ?? 0,
      }));

      // 'new' applications map to 'applied'
      const newCount = countMap['new'] ?? 0;
      const appliedStage = stages.find((s) => s.key === 'applied');
      if (appliedStage) appliedStage.count += newCount;

      const rejectedCount = countMap['rejected'] ?? 0;
      const withdrawnCount = countMap['withdrawn'] ?? 0;

      return { stages, rejectedCount, withdrawnCount, total: result.total };
    },
    enabled: !!tenantId && !!jobId,
    staleTime: 30_000,
  });
}
