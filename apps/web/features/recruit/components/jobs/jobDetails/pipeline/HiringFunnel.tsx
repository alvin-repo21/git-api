import type { PipelineStageCount } from '@/features/recruit/hooks/useJobPipeline';

interface Props {
  stages: PipelineStageCount[];
  rejectedCount: number;
}

export function HiringFunnel({ stages, rejectedCount }: Props) {
  const total = stages.reduce((sum, s) => sum + s.count, 0) + rejectedCount;

  return (
    <div className="rounded-xl border border-[rgb(241,245,249)] bg-white p-5">
      <h3 className="mb-5 text-sm font-bold text-[#111827]">Hiring Funnel</h3>

      <div className="flex items-center gap-2 overflow-x-auto">
        {stages.map((stage, i) => {
          const percent = total > 0 ? Math.round((stage.count / total) * 100) : 0;
          return (
            <div key={stage.key} className="flex items-center">
              {/* Stage card */}
              <div
                className={`flex flex-col items-center gap-2 rounded-[24px] border ${stage.border} ${stage.bg} px-4 py-4 min-w-[100px]`}
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-full ${stage.color} text-lg font-bold text-white`}
                >
                  {stage.count}
                </div>
                <span className="text-center text-xs font-medium text-[#374151]">
                  {stage.label}
                </span>
                <span className="text-xs text-[#9ca3af]">{percent}%</span>
              </div>

              {/* Line connector */}
              {i < stages.length - 1 && (
                <div className="flex flex-col items-center gap-0.5 px-1">
                  <div className="h-px w-6 bg-[#e5e7eb]" />
                  <span className="text-[10px] text-[#9ca3af]">
                    {stages[i + 1] && stage.count > 0
                      ? `${Math.round((stages[i + 1]!.count / stage.count) * 100)}%`
                      : '0%'}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Rejected */}
      <div className="mt-4 flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
        <span className="text-sm text-[#374151]">
          Rejected: <strong>{rejectedCount}</strong>
        </span>
      </div>
    </div>
  );
}
