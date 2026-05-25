import type { EmploymentPreference } from '@payezy/contracts';

const STYLE: Record<EmploymentPreference, { bg: string; color: string; label: string }> = {
  PERMANENT: { bg: '#6366F1', color: '#FFFFFF', label: 'Permanent' },
  TEMPORARY: { bg: '#0EA5E9', color: '#FFFFFF', label: 'Temporary' },
  BOTH: { bg: '#A78BFA', color: '#FFFFFF', label: 'Both' },
};

const NOT_SET = { bg: '#F1F5F9', color: '#64748B', label: 'Not set' };

export default function EmploymentPreferenceBadge({
  value,
}: {
  value: EmploymentPreference | null | undefined;
}) {
  const cfg = value ? STYLE[value] : NOT_SET;
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-xl text-[11px] font-medium whitespace-nowrap shrink-0"
      style={{ background: cfg.bg, color: cfg.color }}
    >
      {cfg.label}
    </span>
  );
}
