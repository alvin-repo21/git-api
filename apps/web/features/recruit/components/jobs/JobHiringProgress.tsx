'use client';

import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@payezy/ui';
import { type HiringState, STATE_COLORS, getHiringState } from '../../lib/hiring-state';

function getTooltip(
  state: HiringState,
  hiredCount: number,
  headcount: number,
  remaining: number,
): string {
  switch (state) {
    case 'empty':  return 'No hires yet.';
    case 'filled': return 'All positions filled.';
    case 'over':   return 'Headcount exceeded approved target.';
    default:       return `${hiredCount} of ${headcount} positions filled. ${remaining} remaining.`;
  }
}

export function JobHiringProgress({
  headcount,
  hiredCount,
}: {
  headcount: number;
  hiredCount: number;
}) {
  const pct       = headcount > 0 ? Math.round((hiredCount / headcount) * 100) : 0;
  const remaining = Math.max(headcount - hiredCount, 0);
  const overBy    = hiredCount - headcount;
  const state     = getHiringState(hiredCount, headcount, pct);
  const color     = STATE_COLORS[state];
  const barWidth  = Math.min(pct, 100);
  const tooltip   = getTooltip(state, hiredCount, headcount, remaining);

  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex flex-col gap-0.5 min-w-[130px] max-w-[160px]">
            {/* Top row: ratio + percentage */}
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold" style={{ color: '#111827' }}>
                {hiredCount}/{headcount}
              </span>
              <span className="text-[11px] font-medium" style={{ color }}>
                {pct}%
              </span>
            </div>

            {/* Progress bar */}
            <div
              className="h-[5px] w-full rounded-full overflow-hidden"
              style={{ background: '#f1f5f9' }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${barWidth}%`, background: color }}
              />
            </div>

            {/* Bottom label */}
            <div className="text-[10px] font-medium mt-0.5" style={{ color }}>
              {state === 'filled'
                ? '✓ Filled'
                : state === 'over'
                ? `+${overBy} Over Target`
                : `${remaining} Remaining`}
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
