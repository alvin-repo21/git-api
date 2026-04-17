import { FileEdit, Clock, Send, CheckCircle } from 'lucide-react';

export default function OfferCount({ offers = [] }) {
  const draft = offers.filter((o) => o.status === 'draft').length;
  const pending = offers.filter((o) => o.status === 'pending_approval').length;
  const sent = offers.filter((o) => o.status === 'sent').length;
  const accepted = offers.filter((o) => o.status === 'accepted').length;

  const stats = [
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
      warn: pending > 0,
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
      {stats.map(({ icon: Icon, label, value, color, iconBg }, i) => (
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
