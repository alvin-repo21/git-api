'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PipelineStageCount } from '@/features/recruit/types';
import { useHorizontalScroll } from '@/features/recruit/hooks/useHorizontalScroll';

interface Props {
  stages: PipelineStageCount[];
  rejectedCount: number;
}

function conversionPct(from: number, to: number): string {
  if (from === 0) return '0%';
  return `${((to / from) * 100).toFixed(1)}%`;
}

export function HiringFunnel({ stages, rejectedCount }: Props) {
  const total = stages.reduce((sum, s) => sum + s.count, 0) + rejectedCount;
  const { scrollRef, canScrollLeft, canScrollRight, scroll } = useHorizontalScroll();

  return (
    <div className="rounded-xl border border-[rgb(241,245,249)] bg-white p-5">
      <h3 className="mb-5 text-sm font-bold text-[#111827]">Hiring Funnel</h3>

      <div className="flex items-center">
        <button
          onClick={() => scroll('left')}
          disabled={!canScrollLeft}
          className="flex items-center justify-center w-7 h-7 shrink-0 rounded-full border border-slate-200 transition-opacity mx-1"
          style={{ opacity: canScrollLeft ? 1 : 0.3, cursor: canScrollLeft ? 'pointer' : 'default' }}
          aria-label="Scroll funnel left"
        >
          <ChevronLeft size={16} className="text-slate-500" />
        </button>

        <div
          ref={scrollRef}
          className="flex items-center gap-1.5 flex-1 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' } as React.CSSProperties}
        >
          {stages.map((stage, i) => (
            <div key={stage.key} className="flex items-center">
              <div
                className={`flex flex-col items-center gap-2 rounded-modal border ${stage.border} ${stage.bg} px-3 py-3 min-w-22`}
              >
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ backgroundColor: stage.hex }}
                >
                  {stage.count}
                </div>
                <span className="text-center text-[11px] font-medium text-[#374151] leading-tight min-h-7 flex items-center justify-center">
                  {stage.label}
                </span>
                <span className="text-[10px] text-[#9ca3af]">
                  {total > 0 ? `${((stage.count / total) * 100).toFixed(1)}%` : '0%'}
                </span>
              </div>

              {i < stages.length - 1 && (
                <div className="flex flex-col items-center gap-0.5 px-1 shrink-0">
                  <div className="h-px w-5 bg-[#e5e7eb]" />
                  <span className="text-[10px] font-medium text-[#6b7280]">
                    {conversionPct(stage.count, stages[i + 1]!.count)}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={() => scroll('right')}
          disabled={!canScrollRight}
          className="flex items-center justify-center w-7 h-7 shrink-0 rounded-full border border-slate-200 transition-opacity mx-1"
          style={{ opacity: canScrollRight ? 1 : 0.3, cursor: canScrollRight ? 'pointer' : 'default' }}
          aria-label="Scroll funnel right"
        >
          <ChevronRight size={16} className="text-slate-500" />
        </button>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
        <span className="text-sm text-[#374151]">
          Rejected: <strong>{rejectedCount}</strong>
        </span>
      </div>
    </div>
  );
}
