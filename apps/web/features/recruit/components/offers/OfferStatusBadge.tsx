import { STATUS_CONFIG } from './offerUtils';

export default function OfferStatusBadge({ status }: { status: string }) {
  const key = status.toLowerCase() as keyof typeof STATUS_CONFIG;
  const cfg = STATUS_CONFIG[key] ?? {
    label: status,
    dot: '#9CA3AF',
    bg: '#F3F4F6',
    color: '#6B7280',
  };
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[13px] font-medium whitespace-nowrap shrink-0"
      style={{ background: cfg.bg, color: cfg.color }}
    >
      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: cfg.dot }} />
      {cfg.label}
    </span>
  );
}
