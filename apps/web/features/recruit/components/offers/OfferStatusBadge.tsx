import { STATUS_CONFIG } from './offerUtils';

export default function OfferStatusBadge({ status }: { status: string }) {
  const key = status.toLowerCase() as keyof typeof STATUS_CONFIG;
  const cfg = STATUS_CONFIG[key] ?? { label: status, dot: '#9CA3AF', bg: '#F3F4F6', color: '#6B7280' };
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0"
      style={{ background: cfg.bg, color: cfg.color }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ background: cfg.dot }}
      />
      {cfg.label}
    </span>
  );
}
