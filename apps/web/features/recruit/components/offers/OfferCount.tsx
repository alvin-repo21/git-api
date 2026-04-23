import { FileEdit, Clock, Send, CheckCircle, type LucideIcon } from 'lucide-react';

interface OfferStats {
  draft: number;
  pendingApproval: number;
  sent: number;
  accepted: number;
}

interface StatRow {
  icon: LucideIcon;
  label: string;
  value: number;
  color: string;
  iconBg: string;
}

export default function OfferCount({ stats }: { stats?: OfferStats }) {
  const draft = stats?.draft ?? 0;
  const pending = stats?.pendingApproval ?? 0;
  const sent = stats?.sent ?? 0;
  const accepted = stats?.accepted ?? 0;

  const rows: StatRow[] = [
    {
      icon: FileEdit,
      label: 'Draft',
      value: draft,
      color: '#6B7280',
      iconBg: 'linear-gradient(135deg,#F9FAFB,#F3F4F6)',
    },
    {
      icon: Clock,
      label: 'Pending Approval',
      value: pending,
      color: '#B45309',
      iconBg: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)',
    },
    {
      icon: Send,
      label: 'Sent / Awaiting',
      value: sent,
      color: '#1D4ED8',
      iconBg: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)',
    },
    {
      icon: CheckCircle,
      label: 'Accepted',
      value: accepted,
      color: '#15803D',
      iconBg: 'linear-gradient(135deg,#F0FDF4,#DCFCE7)',
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-3">
      {rows.map(({ icon: Icon, label, value, color, iconBg }, i) => (
        <div
          key={label}
          className="rounded-[14px] p-4 flex items-center gap-3"
          style={{
            background: 'white',
            border: '1px solid #F1F5F9',
            animation: `pipelineFadeUp 0.3s ease ${i * 50}ms both`,
          }}
        >
          <div
            className="flex items-center justify-center shrink-0"
            style={{ width: 42, height: 42, borderRadius: 12, background: iconBg }}
          >
            <Icon size={20} style={{ color }} />
          </div>
          <div>
            <div className="text-[20px] font-black leading-none" style={{ color: '#111827' }}>
              {value}
            </div>
            <div className="text-[11px] text-gray-400 mt-0.5 font-medium">{label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
