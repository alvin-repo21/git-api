'use client';

import { useJobPipeline } from '@/features/recruit/hooks/useJobPipeline';
import { HiringFunnel } from './HiringFunnel';
import { StageBreakdown } from './StageBreakdown';

interface Props {
  jobId: string;
}

export function JobPipeline({ jobId }: Props) {
  const { data, isLoading, isError } = useJobPipeline(jobId);

  if (isLoading) return <div className="h-40 animate-pulse rounded-xl bg-white" />;
  if (isError || !data)
    return (
      <div className="rounded-xl bg-white p-5 text-sm text-danger">
        Failed to load pipeline data.
      </div>
    );

  return (
    <div className="space-y-6 p-6">
      <HiringFunnel stages={data.stages} rejectedCount={data.rejectedCount} />
      <StageBreakdown stages={data.stages} rejectedCount={data.rejectedCount} />
    </div>
  );
}
