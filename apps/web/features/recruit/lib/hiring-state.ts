export type HiringState = 'empty' | 'in-progress' | 'nearly-full' | 'filled' | 'over';

export const STATE_COLORS: Record<HiringState, string> = {
  empty:         '#9ca3af',
  'in-progress': '#3b82f6',
  'nearly-full': '#f59e0b',
  filled:        '#10b981',
  over:          '#ef4444',
};

export function getHiringState(hiredCount: number, headcount: number, pct: number): HiringState {
  if (headcount === 0 || pct === 0) return 'empty';
  if (hiredCount > headcount)       return 'over';
  if (hiredCount >= headcount)      return 'filled';
  if (pct >= 80)                    return 'nearly-full';
  return 'in-progress';
}
