'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useHorizontalScroll } from '@/features/recruit/hooks/useHorizontalScroll';

interface Stage {
  id: string;
  name: string;
  color?: string;
}

interface ApplicantPipelineBarProps {
  stages: Stage[];
  counts: Record<string, number>;
  activeStage: string;
  onSelect: (stage: string) => void;
}

export default function ApplicantPipelineBar({
  stages,
  counts,
  activeStage,
  onSelect,
}: ApplicantPipelineBarProps) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const allStages = [{ id: 'all', name: 'All', color: '#1D4ED8' }, ...stages];

  const { scrollRef, canScrollLeft, canScrollRight, scroll } = useHorizontalScroll();

  return (
    <div className="flex items-center" style={{ borderBottom: '1.5px solid #F1F5F9' }}>
      <button
        onClick={() => scroll('left')}
        disabled={!canScrollLeft}
        className="flex items-center justify-center w-7 h-7 shrink-0 rounded-full border border-slate-200 transition-opacity mx-1"
        style={{ opacity: canScrollLeft ? 1 : 0.3, cursor: canScrollLeft ? 'pointer' : 'default' }}
        aria-label="Scroll stages left"
      >
        <ChevronLeft size={16} className="text-slate-500" />
      </button>

      <div
        ref={scrollRef}
        className="flex items-center flex-1 overflow-x-auto [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' } as React.CSSProperties}
      >
        {allStages.map((s) => {
          const count = s.id === 'all' ? total : counts[s.id] || 0;
          const active = activeStage === s.id;
          const color = s.color || '#4F46E5';
          return (
            <button
              key={s.id}
              onClick={() => onSelect(s.id)}
              className="flex items-center gap-2 px-4 py-3 text-[13px] font-semibold whitespace-nowrap transition-all shrink-0 relative"
              style={{
                color: active ? color : '#9CA3AF',
                borderBottom: active ? `3px solid ${color}` : '3px solid transparent',
                marginBottom: -1.5,
              }}
            >
              {s.name}
              <span
                className="text-[11px] font-bold px-1.5 py-0.5 rounded-full min-w-5 text-center"
                style={{
                  background: active ? `${color}18` : '#F3F4F6',
                  color: active ? color : '#9CA3AF',
                }}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <button
        onClick={() => scroll('right')}
        disabled={!canScrollRight}
        className="flex items-center justify-center w-7 h-7 shrink-0 rounded-full border border-slate-200 transition-opacity mx-1"
        style={{ opacity: canScrollRight ? 1 : 0.3, cursor: canScrollRight ? 'pointer' : 'default' }}
        aria-label="Scroll stages right"
      >
        <ChevronRight size={16} className="text-slate-500" />
      </button>
    </div>
  );
}
