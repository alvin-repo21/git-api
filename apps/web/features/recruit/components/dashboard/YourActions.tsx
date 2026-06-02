'use client';
import { useState } from 'react';
import {
  ClipboardList,
  FileText,
  Calendar,
  CalendarCheck,
  ChevronRight,
  CheckCircle,
  Clock,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { DashboardActionItem, DashboardActionItemRow } from '@payezy/contracts';

import { useDismissAction } from '../../hooks/useDismissAction';
import { useDashboardViewStore } from '../../stores/dashboardViewStore';

const URGENCY = {
  urgent: { label: 'Urgent', color: '#DC2626', bg: '#FEF2F2' },
  review: { label: 'Review', color: '#1D4ED8', bg: '#EFF6FF' },
  draft: { label: 'Draft', color: '#6B7280', bg: '#F9FAFB' },
  // PE-305: applied to TEMP_STAGE_2_COMPLIANCE rows at ≥72h (urgent before that).
  overdue: { label: 'Overdue', color: '#EF4444', bg: '#FEF2F2' },
};

// PE-305: PE-297 spec for TEMP_STAGE_2_COMPLIANCE rows wants amber (#F59E0B) at
// the 24–72h urgent tier (different from the global urgent red used by
// overdue_scorecards). Stored separately so the existing 4 action types stay
// untouched.
const PE305_URGENT = { label: 'Urgent', color: '#F59E0B', bg: '#FFFBEB' };

// PE-306: PERM_CHASE_START_DATE default urgency is indigo (standard), escalates
// to amber (PE305_URGENT) when offer was accepted >7 days ago.
const PE306_STANDARD = { label: 'Standard', color: '#6366F1', bg: '#EEF2FF' };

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
  // PE-305 — per-row action: each row navigates to its own candidate detail.
  TEMP_STAGE_2_COMPLIANCE: {
    icon: ShieldCheck,
    iconBg: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)',
    iconColor: '#B45309',
    to: '', // unused — per-row routing computed at click time
  },
  // PE-306 — per-row action: each row navigates to the candidate's Offer tab.
  PERM_CHASE_START_DATE: {
    icon: CalendarCheck,
    iconBg: 'linear-gradient(135deg,#EEF2FF,#E0E7FF)',
    iconColor: '#6366F1',
    to: '', // unused — per-row routing computed at click time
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
  const { mutate: dismiss } = useDismissAction();
  const isTeamMode = useDashboardViewStore((s) => s.scope === 'team');
  // PE-305: optimistically hide rows the user just dismissed. The server-side
  // 24h snooze + dashboard cache invalidation handles the durable disappearance;
  // this gives instant feedback before the next fetch lands.
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  function handleDismiss(actionType: 'TEMP_STAGE_2_COMPLIANCE', targetId: string) {
    setDismissedIds((prev) => {
      const next = new Set(prev);
      next.add(targetId);
      return next;
    });
    dismiss(
      { actionType, targetId },
      {
        onError: () => {
          // Roll back the optimistic hide so the row reappears.
          setDismissedIds((prev) => {
            const next = new Set(prev);
            next.delete(targetId);
            return next;
          });
        },
      },
    );
  }

  // Build the rendered list. For action types with `items` populated, expand
  // into one row per item; otherwise keep the existing single count-row.
  type RenderedRow =
    | { kind: 'count'; key: string; action: DashboardActionItem }
    | { kind: 'item'; key: string; action: DashboardActionItem; item: DashboardActionItemRow };
  const renderedRows: RenderedRow[] = [];
  for (let i = 0; i < actions.length; i++) {
    const action = actions[i]!;
    if (action.items && action.items.length > 0) {
      for (const item of action.items) {
        if (dismissedIds.has(item.applicationId)) continue;
        renderedRows.push({
          kind: 'item',
          key: `${action.type}-${item.applicationId}`,
          action,
          item,
        });
      }
    } else {
      renderedRows.push({ kind: 'count', key: `${action.type}-${i}`, action });
    }
  }

  return (
    <div
      className="rounded-modal overflow-hidden"
      style={{ background: 'white', border: '1.5px solid #F1F5F9' }}
    >
      <div className="flex items-center gap-2 px-4 pt-5 pb-3">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#FEF2F2,#FFE4E6)' }}
        >
          <Clock size={15} style={{ color: '#DC2626' }} />
        </div>
        <span className="text-[15px] font-bold text-gray-800">Your Actions</span>
        {renderedRows.length > 0 && (
          <span
            className="ml-auto w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-black text-white"
            style={{ background: '#DC2626' }}
          >
            {renderedRows.length}
          </span>
        )}
      </div>

      <div className="px-1 pb-4 space-y-1">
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
        ) : renderedRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mb-2"
              style={{ background: 'linear-gradient(135deg,#F0FDF4,#DCFCE7)' }}
            >
              <CheckCircle size={20} style={{ color: '#16A34A' }} />
            </div>
            <p className="text-[13px] font-semibold text-gray-600">
              {isTeamMode ? 'No outstanding team actions' : 'All caught up!'}
            </p>
            <p className="text-[12px] text-gray-400 mt-0.5">
              {isTeamMode ? 'Well done — the team is on track' : 'No actions needed right now'}
            </p>
          </div>
        ) : (
          renderedRows.map((row) => {
            const cfg = TYPE_CONFIG[row.action.type] ?? TYPE_CONFIG['unreviewed_cvs']!;
            const Icon = cfg.icon;

            if (row.kind === 'item') {
              const isPerm = row.action.type === 'PERM_CHASE_START_DATE';

              // PE-305: TEMP_STAGE_2_COMPLIANCE — amber at 24–72h, overdue red at ≥72h.
              // PE-306: PERM_CHASE_START_DATE — indigo standard, amber urgent (>7 days).
              const urg = isPerm
                ? row.item.urgency === 'urgent'
                  ? PE305_URGENT
                  : PE306_STANDARD
                : row.item.urgency === 'overdue'
                  ? URGENCY.overdue
                  : PE305_URGENT;

              const label = isPerm
                ? `${row.item.candidateName} — Confirm start date`
                : `${row.item.candidateName} — Send to Stage 2 Compliance`;

              const sub = isPerm
                ? `Offer accepted ${Math.floor(row.item.ageInStageHours / 24)}d ago`
                : `At DBS for ${row.item.ageInStageHours}h`;

              const onRowClick = isPerm
                ? () => { if (row.item.offerId) router.push(`/recruit/offers/${row.item.offerId}`); }
                : () => router.push(`/recruit/applicants/${row.item.applicationId}/profile`);

              return (
                <button
                  key={row.key}
                  onClick={onRowClick}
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
                    <div className="text-[13px] font-semibold text-gray-900 truncate">{label}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[11px] text-gray-500 truncate">{sub}</span>
                      {/* PE-303: assignee chip — only visible in team view */}
                      {isTeamMode && row.item.assigneeName && (
                        <span
                          className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded"
                          style={{ background: '#F0F9FF', color: '#0369A1' }}
                        >
                          {row.item.assigneeName}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className="text-[10px] font-black px-1.5 py-0.5 rounded"
                      style={{ background: urg.bg, color: urg.color }}
                    >
                      {urg.label}
                    </span>
                    {/* Dismiss is only for TEMP_STAGE_2_COMPLIANCE (24h snooze).
                        PERM_CHASE_START_DATE clears only when start date confirmed — no snooze. */}
                    {!isPerm && !isTeamMode && (
                      <button
                        type="button"
                        aria-label="Dismiss for 24 hours"
                        title="Dismiss for 24 hours"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDismiss('TEMP_STAGE_2_COMPLIANCE', row.item.applicationId);
                        }}
                        className="w-5 h-5 rounded flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <X size={12} />
                      </button>
                    )}
                    {isPerm && <ChevronRight size={13} style={{ color: '#9CA3AF' }} />}
                  </div>
                </button>
              );
            }

            // Count-only row (legacy 4 action types).
            const urg = URGENCY[row.action.urgency] ?? URGENCY.review;
            return (
              <button
                key={row.key}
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
                    {row.action.label}
                  </div>
                  <div className="text-[11px] text-gray-500 truncate">{row.action.sub}</div>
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
