'use client';
import type { EmploymentTypeFilter } from '@payezy/contracts';

const OPTIONS: { value: EmploymentTypeFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'perm', label: 'Permanent' },
  { value: 'temp', label: 'Temporary' },
];

interface Props {
  value: EmploymentTypeFilter;
  onChange: (value: EmploymentTypeFilter) => void;
}

export function DashboardEmploymentFilter({ value, onChange }: Props) {
  return (
    <div role="group" aria-label="Filter by employment type" className="flex w-full md:w-auto rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shadow-inner p-1 gap-0.5">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value)}
          className={`flex-1 md:flex-none px-3 py-1.5 text-[12px] font-semibold rounded-[10px] transition-colors ${
            value === opt.value
              ? 'bg-linear-to-r from-primary to-secondary text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-200'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
