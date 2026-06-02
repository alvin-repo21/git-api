'use client';

import type { ElementType } from 'react';
import {
  Mail,
  CalendarPlus,
  Ban,
} from 'lucide-react';
import { ApplicationStatusSchema } from '@payezy/contracts';

import { useUiStore } from '../../../stores/uiStore';
import { formatStageLabel } from '../../../lib/format';
import { STAGE_COLORS } from './applicantUtils';
import ApplicationsMoreMenu, { type ApplicantMenuAction } from './ApplicationsMoreMenu';

const TERMINAL = new Set(['rejected', 'withdrawn']);
const STAGE_ORDER = ApplicationStatusSchema.options
  .map((s: string) => s.toLowerCase())
  .filter((s: string) => !TERMINAL.has(s));

interface Applicant {
  pipeline_stage?: string | null;
  is_disqualified?: boolean;
}

interface Props {
  applicant?: Applicant;
  onAction?: (action: ApplicantMenuAction) => void;
  onMoveStage: (stage: string) => void;
  onEmail?: () => void;
  onSchedule?: () => void;
  onDisqualify?: () => void;
  onRestore?: () => void;
  isPending?: boolean;
  isStarred?: boolean;
  canRemove?: boolean;
}

export default function ApplicationsActionToolbar({
  applicant,
  onAction,
  onMoveStage,
  onEmail,
  onSchedule,
  onDisqualify,
  onRestore,
  isPending = false,
  isStarred = false,
  canRemove = false,
}: Props) {
  const addToast = useUiStore((state) => state.addToast);
  const isTerminalOrFinal =
    applicant?.pipeline_stage === 'hired' ||
    applicant?.pipeline_stage === 'rejected' ||
    applicant?.pipeline_stage === 'withdrawn';
  const currentIdx = STAGE_ORDER.indexOf(applicant?.pipeline_stage || 'applied');
  const nextStage = STAGE_ORDER[currentIdx + 1];
  const nextStageLabel = nextStage ? formatStageLabel(nextStage) : null;
  const currentColor =
    STAGE_COLORS[(applicant?.pipeline_stage ?? '') as keyof typeof STAGE_COLORS] ?? '#4F46E5';

  // PE-207 (PE-310): Schedule Interview is only available when the application
  // is in the INTERVIEW stage of the universal pipeline (was PANEL_INTERVIEW
  // pre-PE-310). The Interviews-tab schedule modal stays universally available
  // — this guard only governs the Applicants-tab entry point.
  const canScheduleInterview = applicant?.pipeline_stage === 'interview';

  type IconBtn = { icon: ElementType; tooltip: string; action: ApplicantMenuAction; onClick: (() => void) | undefined };
  const iconBtns: IconBtn[] = [
    { icon: Mail, tooltip: 'Send email', action: 'email', onClick: onEmail },
    ...(canScheduleInterview
      ? [{ icon: CalendarPlus, tooltip: 'Schedule interview', action: 'schedule' as ApplicantMenuAction, onClick: onSchedule }]
      : []),
  ];

  return (
    <div className="flex items-stretch gap-2 px-4 py-3" style={{ borderTop: '1.5px solid #F1F5F9' }}>
      {/* Left: Move stage + Disqualify */}
      <div className="flex items-stretch gap-2">
        {!isTerminalOrFinal && (
          <button
            onClick={() => { if (nextStage) onMoveStage(nextStage); }}
            disabled={!nextStage || isPending}
            className="px-4 py-1.5 rounded-lg text-[13px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: currentColor, border: `1.5px solid ${currentColor}` }}
          >
            {isPending ? 'Moving…' : `Move to ${nextStageLabel}`}
          </button>
        )}

        <button
          onClick={() =>
            applicant?.is_disqualified
              ? (onRestore || (() => onAction?.('restore')))()
              : (onDisqualify || (() => onAction?.('disqualify')))()
          }
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-all hover:bg-red-50"
          style={{
            color: applicant?.is_disqualified ? '#DC2626' : '#6B7280',
            border: '1.5px solid #E5E7EB',
          }}
        >
          <Ban size={13} />
          {applicant?.is_disqualified ? 'Restore' : 'Disqualify'}
        </button>
      </div>

      {/* Right: Icon buttons + more menu */}
      <div className="ml-auto flex items-center gap-1">
        {iconBtns.map(({ icon: Icon, tooltip, action, onClick }) => (
          <button
            key={action}
            onClick={onClick || (() => onAction?.(action))}
            title={tooltip}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all group"
            style={{ background: '#F9FAFB' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#EFF6FF';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#F9FAFB';
            }}
          >
            <Icon size={15} className="text-gray-500 group-hover:text-blue-600 transition-colors" />
          </button>
        ))}
        <ApplicationsMoreMenu
          isStarred={isStarred}
          canRemove={canRemove}
          onAction={(action: ApplicantMenuAction) => {
            if (action === 'print') {
              window.print();
              return;
            }
            if (action === 'copy-link') {
              void navigator.clipboard.writeText(window.location.href)
                .then(() => addToast({ type: 'success', title: 'Link copied to clipboard' }))
                .catch(() => addToast({ type: 'error', title: 'Failed to copy link' }));
              return;
            }
            onAction?.(action);
          }}
        />
      </div>
    </div>
  );
}
