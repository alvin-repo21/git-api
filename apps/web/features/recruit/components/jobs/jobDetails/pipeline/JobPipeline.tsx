import { HiringFunnel } from './HiringFunnel';
import { StageBreakdown } from './StageBreakdown';
import type { PipelineStageCount } from '@/features/recruit/hooks/useJobPipeline';

const DUMMY_STAGES: PipelineStageCount[] = [
  { key: 'applied',    label: 'Applied',    count: 24, color: 'bg-[#7c6ff7]', border: 'border-2 border-[rgba(99,102,241,0.125)]', bg: 'bg-[#f5f3ff]' },
  { key: 'screening',  label: 'Screening',  count: 18, color: 'bg-[#8b5cf6]', border: 'border-2 border-[#ede9fe]',                 bg: 'bg-[#f5f3ff]' },
  { key: 'interview',  label: 'Interview',  count: 10, color: 'bg-[#f59e0b]', border: 'border-2 border-[#fef3c7]',                 bg: 'bg-[#fffbeb]' },
  { key: 'offer',      label: 'Offer',      count: 4,  color: 'bg-[#22c55e]', border: 'border-2 border-[#dcfce7]',                 bg: 'bg-[#f0fdf4]' },
  { key: 'hired',      label: 'Hired',      count: 2,  color: 'bg-[#16a34a]', border: 'border-2 border-[#bbf7d0]',                 bg: 'bg-[#f0fdf4]' },
];

const DUMMY_REJECTED = 4;

interface Props {
  jobId: string;
}

export function JobPipeline({ jobId: _ }: Props) {
  return (
    <div className="space-y-6">
      <HiringFunnel stages={DUMMY_STAGES} rejectedCount={DUMMY_REJECTED} />
      <StageBreakdown stages={DUMMY_STAGES} rejectedCount={DUMMY_REJECTED} />
    </div>
  );
}
