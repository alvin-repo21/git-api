/**
 * PE-261 — Category tab strip for Settings → Integrations.
 *
 * Renders an "All" tab plus one tab per visible category, with a count chip.
 * Active tab gets indigo background + white text; inactive tabs are slate.
 * Matches the bolt.host prototype's chip style.
 *
 * The visible category list is computed by integration-feature-flags.ts —
 * v1 shows Job Boards / Calendar / Video; the rest are env-flag-gated.
 */

'use client';

import type { IntegrationCategory } from '@payezy/contracts';

import { CATEGORY_LABELS } from './integration-feature-flags';

export type CategoryTab = IntegrationCategory | 'ALL';

interface CategoryTabStripProps {
  categories: readonly IntegrationCategory[];
  counts: Partial<Record<IntegrationCategory, number>>;
  active: CategoryTab;
  onChange: (tab: CategoryTab) => void;
}

export default function CategoryTabStrip({
  categories,
  counts,
  active,
  onChange,
}: CategoryTabStripProps) {
  const totalCount = categories.reduce((sum, cat) => sum + (counts[cat] ?? 0), 0);

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <TabButton
        label="All"
        count={totalCount}
        isActive={active === 'ALL'}
        onClick={() => onChange('ALL')}
      />
      {categories.map((cat) => (
        <TabButton
          key={cat}
          label={CATEGORY_LABELS[cat]}
          count={counts[cat] ?? 0}
          isActive={active === cat}
          onClick={() => onChange(cat)}
        />
      ))}
    </div>
  );
}

interface TabButtonProps {
  label: string;
  count: number;
  isActive: boolean;
  onClick: () => void;
}

function TabButton({ label, count, isActive, onClick }: TabButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      className={
        isActive
          ? 'inline-flex items-center gap-1.5 h-8 px-3 rounded-full border text-[12px] font-semibold transition-all bg-indigo-500 text-white border-indigo-500'
          : 'inline-flex items-center gap-1.5 h-8 px-3 rounded-full border text-[12px] font-semibold transition-all bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
      }
    >
      {label}
      <span
        className={
          isActive
            ? 'text-[11px] font-semibold text-indigo-100'
            : 'text-[11px] font-semibold text-slate-400'
        }
      >
        {count}
      </span>
    </button>
  );
}
