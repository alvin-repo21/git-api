import {
  ClipboardList,
  AlertTriangle,
  Clock,
  FileText,
  Calendar,
  ChevronRight,
  CheckCircle,
  Send,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

type UrgencyKey = 'urgent' | 'action' | 'warning' | 'normal' | 'low';

const URGENCY: Record<UrgencyKey, { label: string; color: string; bg: string }> = {
  urgent: { label: 'Urgent', color: '#DC2626', bg: '#FEF2F2' },
  action: { label: 'Action', color: '#1D4ED8', bg: '#EFF6FF' },
  warning: { label: 'Warning', color: '#B45309', bg: '#FFFBEB' },
  normal: { label: 'Review', color: '#4B5563', bg: '#F3F4F6' },
  low: { label: 'Draft', color: '#6B7280', bg: '#F9FAFB' },
};

function buildActions(pendingActions: PendingActions) {
  const items = [];

  if (pendingActions?.missingFeedback > 0) {
    items.push({
      urgency: 'urgent',
      icon: ClipboardList,
      iconBg: 'linear-gradient(135deg,#FEF2F2,#FFE4E6)',
      iconColor: '#DC2626',
      title: `Submit ${pendingActions.missingFeedback} overdue scorecard${pendingActions.missingFeedback > 1 ? 's' : ''}`,
      subtitle: 'Completed interviews without feedback',
      to: '/interviews',
    });
  }

  if (pendingActions?.pendingOfferApprovals > 0) {
    items.push({
      urgency: 'action',
      icon: CheckCircle,
      iconBg: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)',
      iconColor: '#1D4ED8',
      title: `Approve ${pendingActions.pendingOfferApprovals} pending offer${pendingActions.pendingOfferApprovals > 1 ? 's' : ''}`,
      subtitle: 'Offers waiting for your sign-off',
      to: '/offers',
    });
  }

  if (pendingActions?.expiringOffers > 0) {
    items.push({
      urgency: 'warning',
      icon: AlertTriangle,
      iconBg: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)',
      iconColor: '#B45309',
      title: `${pendingActions.expiringOffers} offer${pendingActions.expiringOffers > 1 ? 's' : ''} expiring soon`,
      subtitle: 'Offers expiring within 48 hours',
      to: '/offers',
    });
  }

  if (pendingActions?.unreviewedCVs > 0) {
    items.push({
      urgency: 'normal',
      icon: FileText,
      iconBg: 'linear-gradient(135deg,#F3F4F6,#E5E7EB)',
      iconColor: '#374151',
      title: `Review ${pendingActions.unreviewedCVs} unreviewed CV${pendingActions.unreviewedCVs > 1 ? 's' : ''}`,
      subtitle: 'New applicants awaiting screening',
      to: '/applicants',
    });
  }

  if (pendingActions?.unscheduledInterviews > 0) {
    items.push({
      urgency: 'normal',
      icon: Calendar,
      iconBg: 'linear-gradient(135deg,#F3F4F6,#E5E7EB)',
      iconColor: '#374151',
      title: `Schedule ${pendingActions.unscheduledInterviews} interview${pendingActions.unscheduledInterviews > 1 ? 's' : ''}`,
      subtitle: 'Candidates in interview stage without a booking',
      to: '/interviews',
    });
  }

  if (pendingActions?.draftOffers > 0) {
    items.push({
      urgency: 'low',
      icon: Send,
      iconBg: 'linear-gradient(135deg,#F9FAFB,#F3F4F6)',
      iconColor: '#6B7280',
      title: `${pendingActions.draftOffers} draft offer${pendingActions.draftOffers > 1 ? 's' : ''} ready to send`,
      subtitle: 'Complete and send pending offers',
      to: '/offers',
    });
  }

  return items;
}

interface PendingActions {
  missingFeedback: number;
  pendingOfferApprovals: number;
  expiringOffers: number;
  unreviewedCVs: number;
  unscheduledInterviews: number;
  draftOffers: number;
}

export default function YourActions({ pendingActions, loading }: { pendingActions: PendingActions | null; loading: boolean }) {
  const router = useRouter();
  const actions = pendingActions ? buildActions(pendingActions) : [];
  const totalCount = actions.length;

  return (
    <div
      className="rounded-modal overflow-hidden"
      style={{ background: 'white', border: '1.5px solid #F1F5F9' }}
    >
      <div className="flex items-center gap-2 px-5 pt-5 pb-3">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#FEF2F2,#FFE4E6)' }}
        >
          <Clock size={15} style={{ color: '#DC2626' }} />
        </div>
        <span className="text-[14px] font-black text-gray-800">Your Actions</span>
        {totalCount > 0 && (
          <span
            className="ml-auto w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-black text-white"
            style={{ background: '#DC2626' }}
          >
            {totalCount}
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
            const Icon = action.icon;
            const urg = URGENCY[action.urgency as UrgencyKey];
            return (
              <button
                key={i}
                onClick={() => router.push(`/recruit${action.to}`)}
                className="w-full flex items-center gap-3 p-3 rounded-xl text-left group transition-all duration-200"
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
                  style={{ background: action.iconBg }}
                >
                  <Icon size={16} style={{ color: action.iconColor }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-gray-900 truncate">
                    {action.title}
                  </div>
                  <div className="text-[11px] text-gray-500 truncate">{action.subtitle}</div>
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
