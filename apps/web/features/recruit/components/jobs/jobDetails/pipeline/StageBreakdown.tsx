import type { PipelineStageCount } from '@/features/recruit/hooks/useJobPipeline';

interface Props {
  stages: PipelineStageCount[];
  rejectedCount: number;
}

export function StageBreakdown({ stages, rejectedCount }: Props) {
  const allStages = [
    ...stages,
    {
      key: 'rejected',
      label: 'Rejected',
      count: rejectedCount,
      hex: '#ef4444',
      border: '',
      bg: '',
    },
  ];

  const max = Math.max(...allStages.map((s) => s.count), 1);

  return (
    <div className="rounded-xl border border-[rgb(241,245,249)] bg-white p-5">
      <h3 className="mb-5 text-sm font-bold text-[#111827]">Stage Breakdown</h3>

      <div className="flex flex-col gap-3">
        {allStages.map((stage) => (
          <div key={stage.key} className="flex items-center gap-4">
            <span className="w-36 shrink-0 text-sm text-[#374151]">{stage.label}</span>
            <div className="relative flex-1 h-2 rounded-full bg-[#f1f5f9]">
              <div
                className="h-2 rounded-full"
                style={{ width: `${(stage.count / max) * 100}%`, backgroundColor: stage.hex }}
              />
            </div>
            <span className="w-4 shrink-0 text-right text-sm font-medium text-[#374151]">
              {stage.count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
