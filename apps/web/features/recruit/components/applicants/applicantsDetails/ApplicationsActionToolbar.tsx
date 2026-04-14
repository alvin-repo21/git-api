'use client';

import {
  Mail,
  CalendarPlus,
  MessageSquare,
  Tag,
  ClipboardCopy,
  Ban,
  ChevronDown,
} from 'lucide-react';
import { useState } from 'react';
import { ApplicationStatusSchema } from '@payezy/contracts';

import { STAGE_COLORS } from './applicantUtils';
import ApplicationsMoreMenu from './ApplicationsMoreMenu';

const TERMINAL = new Set(['rejected', 'withdrawn']);
const STAGE_ORDER = ApplicationStatusSchema.options
  .map((s: string) => s.toLowerCase())
  .filter((s: string) => !TERMINAL.has(s));

interface Applicant {
  pipeline_stage?: string | null;
  is_disqualified?: boolean;
}

interface Stage {
  id: string;
  name?: string;
}

interface Props {
  applicant?: Applicant;
  stages: Stage[];
  onAction?: (action: string) => void;
  onMoveStage: (stage: string) => void;
  onEmail?: () => void;
  onSchedule?: () => void;
  onComment?: () => void;
  onDisqualify?: () => void;
  onRestore?: () => void;
  onStar?: () => void;
  isPending?: boolean;
}

export default function CandidateActionToolbar({
  applicant,
  stages,
  onAction,
  onMoveStage,
  onEmail,
  onSchedule,
  onComment,
  onDisqualify,
  onRestore,
  onStar,
  isPending = false,
}: Props) {
  const [stageOpen, setStageOpen] = useState(false);

  const currentIdx = STAGE_ORDER.indexOf(applicant?.pipeline_stage || 'applied');
  const nextStage = STAGE_ORDER[currentIdx + 1];
  const nextStageLabel = nextStage ? nextStage.charAt(0).toUpperCase() + nextStage.slice(1) : null;
  const currentColor =
    STAGE_COLORS[(applicant?.pipeline_stage ?? '') as keyof typeof STAGE_COLORS] ?? '#4F46E5';

  const iconBtns = [
    { icon: ClipboardCopy, tooltip: 'Copy to clipboard', action: 'copy' },
    { icon: Mail, tooltip: 'Send email', action: 'email', onClick: onEmail },
    { icon: CalendarPlus, tooltip: 'Schedule event', action: 'schedule', onClick: onSchedule },
    { icon: MessageSquare, tooltip: 'Add comment', action: 'comment', onClick: onComment },
    { icon: Tag, tooltip: 'Manage tags', action: 'tags' },
  ];

  return (
    <div
      className="flex items-center gap-2 px-4 py-2.5 rounded-full"
      style={{
        background: 'white',
        boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
        border: '1px solid #F1F5F9',
        animation: 'dropIn 0.2s cubic-bezier(0.34,1.56,0.64,1) both',
      }}
    >
      <ApplicationsMoreMenu
        onAction={(action: string) => {
          if (action === 'star' && onStar) {
            onStar();
            return;
          }
          if (action === 'print') {
            window.print();
            return;
          }
          onAction?.(action);
        }}
      />

      <div className="w-px h-5 mx-0.5" style={{ background: '#E5E7EB' }} />

      {iconBtns.map(({ icon: Icon, tooltip, action, onClick }) => (
        <button
          key={action}
          onClick={onClick || (() => onAction?.(action))}
          title={tooltip}
          className="w-10 h-10 rounded-full flex items-center justify-center transition-all group relative"
          style={{ background: '#F9FAFB' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#EFF6FF';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = '#F9FAFB';
          }}
        >
          <Icon size={16} className="text-gray-600 group-hover:text-blue-600 transition-colors" />
        </button>
      ))}

      <div className="w-px h-5 mx-0.5" style={{ background: '#E5E7EB' }} />

      <button
        onClick={() =>
          applicant?.is_disqualified
            ? (onRestore || (() => onAction?.('restore')))()
            : (onDisqualify || (() => onAction?.('disqualify')))()
        }
        className="flex items-center gap-1.5 px-3 py-2 rounded-full text-[13px] font-semibold transition-all hover:bg-red-50"
        style={{ color: applicant?.is_disqualified ? '#DC2626' : '#6B7280' }}
      >
        <Ban size={13} />
        {applicant?.is_disqualified ? 'Restore' : 'Disqualify'}
      </button>

      <div className="w-px h-5 mx-0.5" style={{ background: '#E5E7EB' }} />

      <div className="relative">
        <div
          className="flex items-center rounded-full overflow-hidden"
          style={{ border: `2px solid ${currentColor}` }}
        >
          {nextStageLabel && (
            <button
              onClick={() => onMoveStage(nextStage!)}
              disabled={isPending}
              className="px-4 py-1.5 text-[13px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: currentColor }}
            >
              {isPending ? 'Moving…' : `Move to ${nextStageLabel}`}
            </button>
          )}
          <button
            onClick={() => setStageOpen((v) => !v)}
            disabled={isPending}
            className="px-2 py-1.5 text-[13px] font-bold transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: currentColor,
              color: 'white',
              borderLeft: `1px solid rgba(255,255,255,0.3)`,
            }}
          >
            <ChevronDown size={13} />
          </button>
        </div>
        {stageOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setStageOpen(false)} />
            <div
              className="absolute right-0 top-12 z-20 w-44 rounded-xl shadow-lg py-1"
              style={{ background: 'white', border: '1px solid #F1F5F9' }}
            >
              {stages.map((s) => {
                const sn = s.name?.toLowerCase() ?? '';
                const isCurrent = sn === (applicant?.pipeline_stage || 'applied');
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      setStageOpen(false);
                      onMoveStage(sn);
                    }}
                    className="w-full text-left px-4 py-2 text-[12px] font-semibold flex items-center gap-2 hover:bg-gray-50"
                    style={{ color: STAGE_COLORS[sn as keyof typeof STAGE_COLORS] ?? '#374151' }}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        background:
                          STAGE_COLORS[sn as keyof typeof STAGE_COLORS] ?? '#9CA3AF',
                      }}
                    />
                    {s.name}
                    {isCurrent && (
                      <span className="ml-auto text-[10px] text-gray-400">Current</span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
