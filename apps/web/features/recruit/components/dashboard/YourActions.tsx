'use client';
import {
  ClipboardList,
  FileText,
  Calendar,
  ChevronRight,
  CheckCircle,
  Clock,
  Send,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { DashboardActionItem } from '@payezy/contracts';

const URGENCY = {
  urgent: { label: 'Urgent', color: '#DC2626', bg: '#FEF2F2' },
  review: { label: 'Review', color: '#1D4ED8', bg: '#EFF6FF' },
  draft: { label: 'Draft', color: '#6B7280', bg: '#F9FAFB' },
  // PE-305: applied to TEMP_STAGE_2_COMPLIANCE rows at ≥72h (urgent before that).
  overdue: { label: 'Overdue', color: '#EF4444', bg: '#FEF2F2' },
};

const TYPE_CONFIG: Record<
  string,
  { icon: typeof ClipboardList; iconBg: string; iconColor: string; to: string }
> = {
  overdue_scorecards: {
    icon: ClipboardList,
    iconBg: 'linear-gradient(135deg,#FEF2F2,#FFE4E6)',
    iconColor: '#DC2626',
    to: '/interviews',
  },
  unreviewed_cvs: {
    icon: FileText,
    iconBg: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)',
    iconColor: '#1D4ED8',
    to: '/applicants',
  },
  schedule_interviews: {
    icon: Calendar,
    iconBg: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)',
    iconColor: '#B45309',
    to: '/interviews',
  },
  draft_offers: {
    icon: Send,
    iconBg: 'linear-gradient(135deg,#F0FDF4,#DCFCE7)',
    iconColor: '#15803D',
    to: '/offers',
  },
};

export default function YourActions({
  actions = [],
  loading,
}: {
  actions?: DashboardActionItem[];
  loading: boolean;
}) {
  const router = useRouter();

  return (
    <div
      className="rounded-modal overflow-hidden"
      style={{ background: 'white', border: '1.5px solid #F1F5F9' }}
    >
      <div className="flex items-center gap-2 px-5 pt-5 pb-3">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#FEF2F2,#FFE4E6)' }}
        >
          <Clock size={15} style={{ color: '#DC2626' }} />
        </div>
        <span className="text-[15px] font-bold text-gray-800">Your Actions</span>
        {actions.length > 0 && (
          <span
            className="ml-auto w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-black text-white"
            style={{ background: '#DC2626' }}
          >
            {actions.length}
          </span>
        )}
      </div>

      <div className="px-3 pb-4 space-y-1">
        {loading ? (
          [0, 1, 2].map((i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-3 rounded-xl animate-pulse"
              style={{ background: '#F9FAFB' }}
            >
              <div className="w-9 h-9 bg-gray-200 rounded-full shrink-0" />
              <div className="flex-1">
                <div className="h-3.5 w-40 bg-gray-200 rounded mb-1.5" />
                <div className="h-3 w-32 bg-gray-200 rounded" />
              </div>
            </div>
          ))
        ) : actions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mb-2"
              style={{ background: 'linear-gradient(135deg,#F0FDF4,#DCFCE7)' }}
            >
              <CheckCircle size={20} style={{ color: '#16A34A' }} />
            </div>
            <p className="text-[13px] font-semibold text-gray-600">All caught up!</p>
            <p className="text-[12px] text-gray-400 mt-0.5">No actions needed right now</p>
          </div>
        ) : (
          actions.map((action, i) => {
            const cfg = TYPE_CONFIG[action.type] ?? TYPE_CONFIG['unreviewed_cvs']!;
            const Icon = cfg.icon;
            const urg = URGENCY[action.urgency] ?? URGENCY.review;
            return (
              <button
                key={i}
                onClick={() => router.push(`/recruit${cfg.to}`)}
                className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all duration-200"
                style={{ background: 'transparent' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#F9FAFB';
                  e.currentTarget.style.transform = 'translateX(4px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.transform = 'none';
                }}
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: cfg.iconBg }}
                >
                  <Icon size={16} style={{ color: cfg.iconColor }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-gray-900 truncate">
                    {action.label}
                  </div>
                  <div className="text-[11px] text-gray-500 truncate">{action.sub}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className="text-[10px] font-black px-1.5 py-0.5 rounded"
                    style={{ background: urg.bg, color: urg.color }}
                  >
                    {urg.label}
                  </span>
                  <ChevronRight size={13} style={{ color: '#9CA3AF' }} />
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
