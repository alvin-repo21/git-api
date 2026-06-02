'use client';
import { EmploymentPreferenceSchema, type EmploymentPreference } from '@payezy/contracts';

const ACTIVE_STYLE: Record<EmploymentPreference, { bg: string }> = {
  PERMANENT: { bg: '#6366F1' },
  TEMPORARY: { bg: '#0EA5E9' },
  BOTH: { bg: '#A78BFA' },
};

const LABELS: Record<EmploymentPreference, string> = {
  PERMANENT: 'Permanent',
  TEMPORARY: 'Temporary',
  BOTH: 'Both',
};

export default function EmploymentPreferenceSegmentedControl({
  value,
  onChange,
  invalid = false,
  disabled = false,
  id,
}: {
  value: EmploymentPreference | null | undefined;
  onChange: (next: EmploymentPreference) => void;
  invalid?: boolean;
  disabled?: boolean;
  id?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-required="true"
      aria-invalid={invalid || undefined}
      aria-disabled={disabled || undefined}
      id={id}
      className="flex flex-col md:flex-row gap-2 md:gap-1.5"
    >
      {EmploymentPreferenceSchema.options.map((opt) => {
        const isActive = value === opt;
        return (
          <button
            key={opt}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={disabled}
            onClick={() => !disabled && onChange(opt)}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-lg text-[13px] font-medium transition-colors ${
              isActive
                ? 'text-white border border-transparent'
                : 'text-gray-700 bg-white border border-gray-300 hover:border-gray-400'
            } ${disabled ? 'cursor-not-allowed opacity-75' : ''}`}
            style={isActive ? { background: ACTIVE_STYLE[opt].bg } : undefined}
          >
            {LABELS[opt]}
          </button>
        );
      })}
    </div>
  );
}
