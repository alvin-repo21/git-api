'use client';

import { useState } from 'react';
import { addMinutes } from 'date-fns';
import { useDateTimeFormat } from '@/features/recruit/hooks/useDateTimeFormat';
import {
  X,
  CalendarDays,
  Clock,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Copy,
  MapPin,
  Phone,
  Video,
  UserRound,
  Code2,
  Users,
  AlertCircle,
  CheckCircle2,
  Star,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@payezy/ui';
import type { InterviewScheduleResponse } from '@payezy/contracts';
import ScorecardPanel from '../PendingFeedback/ScorecardPanel';
import ConfirmDialog from '../../../settings/settingsDetails/Team/ConfirmDialog';
import VideoSyncBadge from './VideoSyncBadge';
import RescheduleInterviewDialog from './RescheduleInterviewDialog';
import { useCompleteInterview } from '../../../../hooks/useCompleteInterview';
import { useCancelInterview } from '../../../../hooks/useCancelInterview';

// PE-206: Calendar entries (TASK / REMINDER) cannot be marked completed.
const NON_INTERVIEW_TYPES: ReadonlySet<string> = new Set(['TASK', 'REMINDER']);

// ── Config ────────────────────────────────────────────────────────────────────

type Conf = { bg: string; color: string; label: string; Icon: LucideIcon };

const TYPE_CONFIG: Record<string, Conf> = {
  PHONE: { bg: '#EFF6FF', color: '#3B82F6', label: 'Phone', Icon: Phone },
  VIDEO: { bg: '#DBEAFE', color: '#1D4ED8', label: 'Video', Icon: Video },
  IN_PERSON: { bg: '#DCFCE7', color: '#166534', label: 'In Person', Icon: UserRound },
  TECHNICAL: { bg: '#EDE9FE', color: '#5B21B6', label: 'Technical', Icon: Code2 },
  PANEL: { bg: '#FCE7F3', color: '#9D174D', label: 'Panel', Icon: Users },
  ASSESSMENT: { bg: '#EDE9FE', color: '#5B21B6', label: 'Assessment', Icon: Code2 },
  TASK: { bg: '#F3F4F6', color: '#374151', label: 'Task', Icon: Code2 },
  REMINDER: { bg: '#EFF6FF', color: '#3B82F6', label: 'Reminder', Icon: Phone },
};

const STATUS_CONFIG: Record<string, { bg: string; color: string; label: string }> = {
  SCHEDULED: { bg: '#EFF6FF', color: '#3B82F6', label: 'Scheduled' },
  COMPLETED: { bg: '#F3F4F6', color: '#374151', label: 'Completed' },
  CANCELLED: { bg: '#FEF2F2', color: '#DC2626', label: 'Cancelled' },
  NO_SHOW: { bg: '#F9FAFB', color: '#6B7280', label: 'No Show' },
};

const AVATAR_COLORS = [
  '#6366F1',
  '#8B5CF6',
  '#EC4899',
  '#F59E0B',
  '#10B981',
  '#3B82F6',
  '#14B8A6',
  '#F97316',
];

function avatarColor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length] ?? '#6366F1';
}

function nameInitials(name: string): string {
  const parts = name.trim().split(' ');
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?';
}

// ── Section card wrapper ──────────────────────────────────────────────────────

function SectionCard({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div
      className="rounded-xl p-4"
      style={{ background: '#F8FAFC', border: '1px solid rgb(241, 245, 249)' }}
    >
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">{label}</p>
      {children}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

interface Props {
  interview: InterviewScheduleResponse | null;
  onClose: () => void;
}

export function InterviewDetailPanel({ interview, onClose }: Props) {
  const [questionsOpen, setQuestionsOpen] = useState(false);
  const [scorecardOpen, setScorecardOpen] = useState(false);
  const [scorecardSubmitted, setScorecardSubmitted] = useState(false);
  const [completeConfirmOpen, setCompleteConfirmOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const completeMutation = useCompleteInterview();
  const cancelMutation = useCancelInterview();
  const { formatTime, formatLongDate } = useDateTimeFormat();

  if (!interview) return null;

  // PE-206: only past-time SCHEDULED interviews of a real type can be marked completed.
  const canMarkCompleted =
    interview.status === 'SCHEDULED' &&
    !NON_INTERVIEW_TYPES.has(interview.interviewType) &&
    new Date(interview.scheduledAt) < new Date();

  const typeConf = TYPE_CONFIG[interview.interviewType] ?? TYPE_CONFIG['PHONE']!;
  const statusConf = STATUS_CONFIG[interview.status] ?? STATUS_CONFIG['SCHEDULED']!;
  const TypeIcon = typeConf.Icon;

  const scheduledDate = new Date(interview.scheduledAt);
  const endDate = addMinutes(scheduledDate, interview.durationMinutes);

  const interviewerCount = interview.interviewerIds?.length ?? 0;

  const r = interview as Record<string, unknown>;
  const firstName = (r['candidateFirstName'] as string | undefined) ?? '';
  const lastName = (r['candidateLastName'] as string | undefined) ?? '';
  const middleName = (r['candidateMiddleName'] as string | null | undefined) ?? null;
  const candidateName = firstName || lastName ? [firstName, middleName, lastName].filter(Boolean).join(' ') : '—';
  const initials =
    firstName || lastName ? `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase() : '?';
  const jobTitle = (r['jobTitle'] as string | undefined) ?? '—';
  const interviewerNames = (r['interviewerNames'] as string[] | undefined) ?? [];
  const scorecardObj = r['scorecard'] as Record<string, unknown> | null | undefined;
  const sc = scorecardObj ?? r;
  const scorecardRating = (sc['rating'] as number | undefined) ?? null;
  const scorecardRec = (sc['recommendation'] as string | undefined) ?? null;
  const scorecardNotes = (sc['notes'] as string | undefined) ?? null;
  const hasScorecard = scorecardObj != null || scorecardRating != null || r['scorecardId'] != null;

  const REC_LABEL: Record<string, { label: string; color: string; bg: string }> = {
    STRONG_HIRE: { label: 'Strong Yes', color: '#166534', bg: '#DCFCE7' },
    HIRE: { label: 'Yes', color: '#166534', bg: '#DCFCE7' },
    NEUTRAL: { label: 'Maybe', color: '#92400E', bg: '#FEF3C7' },
    NO_HIRE: { label: 'No', color: '#991B1B', bg: '#FEE2E2' },
    STRONG_NO_HIRE: { label: 'Strong No', color: '#991B1B', bg: '#FEE2E2' },
  };
  const recConf = scorecardRec ? (REC_LABEL[scorecardRec] ?? null) : null;

  const scorecardInterview = {
    id: interview.id,
    title: interview.title ?? typeConf.label,
    interview_type: interview.interviewType,
    scheduled_at: interview.scheduledAt,
    applicants: firstName || lastName ? { first_name: firstName, middle_name: middleName, last_name: lastName } : null,
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-60 h-full bg-black/20"
        style={{ background: 'rgba(15,23,42,0.35)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="fixed right-0 top-0 h-full z-60 w-120 bg-white flex flex-col shadow-2xl"
        style={{ animation: 'slideInRight 0.3s cubic-bezier(0.16,1,0.3,1)' }}
      >
        {/* ── Header ───────────────────────────────────────────────────────── */}
        <div
          className="flex items-center justify-between px-5 py-3 shrink-0"
          style={{ borderBottom: '1px solid #F1F5F9' }}
        >
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold"
              style={{ background: typeConf.bg, color: typeConf.color }}
            >
              <TypeIcon size={10} />
              {typeConf.label}
            </span>
            <span
              className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              style={{ background: statusConf.bg, color: statusConf.color }}
            >
              {statusConf.label}
            </span>
          </div>
          <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full" onClick={onClose}>
            <X size={14} />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* ── Title block ──────────────────────────────────────────────── */}
          <div className="px-5 py-4" style={{ borderBottom: '1px solid #F1F5F9' }}>
            <h2 className="text-[18px] font-bold text-gray-900 leading-snug">
              {interview.title ?? typeConf.label}
              {candidateName !== '—' && (
                <span className="text-gray-400 font-normal"> — {candidateName}</span>
              )}
            </h2>
            <p className="text-[13px] text-gray-500 mt-0.5">
              {jobTitle} · Round {interview.round}
            </p>
          </div>

          <div className="px-5 py-4 space-y-5">
            {/* ── Schedule ─────────────────────────────────────────────── */}
            <SectionCard label="Schedule">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5 text-[13px] text-gray-700">
                  <CalendarDays
                    size={15}
                    className="shrink-0"
                    style={{ color: 'rgb(29,78,216)' }}
                  />
                  <span className="font-medium">{formatLongDate(scheduledDate)}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[13px] text-gray-700">
                  <Clock size={15} className="shrink-0" style={{ color: 'rgb(29,78,216)' }} />
                  <span className="font-medium">
                    {formatTime(scheduledDate)} – {formatTime(endDate)} ({interview.durationMinutes}{' '}
                    min)
                  </span>
                </div>
                {interview.location && (
                  <div className="flex items-center gap-2.5 text-[13px] text-gray-700">
                    <MapPin size={15} className="shrink-0" style={{ color: 'rgb(29,78,216)' }} />
                    <span className="font-medium">{interview.location}</span>
                  </div>
                )}
                {interview.meetingUrl && (
                  <div
                    className="flex items-center gap-2 rounded-lg"
                    style={{ background: '#F9FAFB' }}
                  >
                    <Video size={14} className="shrink-0" style={{ color: 'rgb(29,78,216)' }} />
                    <span
                      className="flex-1 text-[12px] font-medium truncate"
                      style={{ color: '#3B82F6' }}
                    >
                      {interview.meetingUrl}
                    </span>
                    <button
                      className="shrink-0 text-gray-400 hover:text-gray-600"
                      onClick={() => navigator.clipboard.writeText(interview.meetingUrl!)}
                      title="Copy link"
                    >
                      <Copy size={13} />
                    </button>
                    <a
                      href={interview.meetingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-gray-400 hover:text-gray-600"
                      title="Open meeting"
                    >
                      <ExternalLink size={13} />
                    </a>
                  </div>
                )}
                {/* PE-288 — attribution chip(s) showing which provider created the meeting. */}
                <VideoSyncBadge videoSync={interview.videoSync} />
              </div>
            </SectionCard>

            {/* ── Interviewers ─────────────────────────────────────────── */}
            <SectionCard label={`Interviewers (${interviewerNames.length || interviewerCount})`}>
              {interviewerNames.length > 0 ? (
                <div className="space-y-2">
                  {interviewerNames.map((name, i) => (
                    <div key={i} className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-bold shrink-0"
                          style={{ background: avatarColor(name) }}
                        >
                          {nameInitials(name)}
                        </div>
                        <p className="text-[13px] text-gray-800 font-semibold leading-tight">
                          {name}
                        </p>
                      </div>
                      <AlertCircle size={14} style={{ color: '#F59E0B' }} className="shrink-0" />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] text-gray-600">
                  {interviewerCount === 0
                    ? 'No interviewers assigned'
                    : interviewerCount === 1
                      ? '1 interviewer assigned'
                      : `${interviewerCount} interviewers assigned`}
                </p>
              )}
            </SectionCard>

            {/* ── Candidate ────────────────────────────────────────────── */}
            <SectionCard label="Candidate">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-bold shrink-0"
                    style={{ background: '#6366F1' }}
                  >
                    {initials}
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-gray-800">{candidateName}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{jobTitle}</p>
                  </div>
                </div>
                <Link href={`/recruit/applicants/${interview.applicationId}`}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[12px] font-semibold h-auto gap-1 shrink-0"
                    style={{ color: '#3B82F6' }}
                  >
                    View Profile
                    <ExternalLink size={11} />
                  </Button>
                </Link>
              </div>
            </SectionCard>

            {/* ── Scorecard ────────────────────────────────────────────── */}
            <SectionCard label="Scorecard">
              {hasScorecard || scorecardSubmitted ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 size={14} style={{ color: '#22C55E' }} />
                    <span className="text-[13px] font-semibold" style={{ color: '#16A34A' }}>
                      Submitted
                    </span>
                  </div>
                  {scorecardRating != null && (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            style={{
                              fill: i < scorecardRating ? '#F59E0B' : 'none',
                              color: i < scorecardRating ? '#F59E0B' : '#D1D5DB',
                            }}
                          />
                        ))}
                      </div>
                      <span className="text-[12px] font-semibold text-gray-600">
                        {scorecardRating}/5
                      </span>
                      {recConf && (
                        <span
                          className="text-[11px] font-bold rounded-full px-2 py-0.5"
                          style={{ background: recConf.bg, color: recConf.color }}
                        >
                          {recConf.label}
                        </span>
                      )}
                    </div>
                  )}
                  {scorecardNotes && (
                    <p className="text-[12px] text-gray-500 leading-relaxed">{scorecardNotes}</p>
                  )}
                </div>
              ) : interview.status === 'COMPLETED' ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle size={15} style={{ color: '#F59E0B' }} className="shrink-0" />
                    <span className="text-[13px] text-gray-500">Not yet submitted</span>
                  </div>
                  <Button
                    size="sm"
                    className="rounded-full text-[12px] font-semibold w-full"
                    onClick={() => setScorecardOpen(true)}
                  >
                    Submit Scorecard
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <AlertCircle size={15} style={{ color: '#F59E0B' }} className="shrink-0" />
                  <span className="text-[13px] text-gray-500">Not yet submitted</span>
                </div>
              )}
            </SectionCard>

            {/* ── Suggested questions collapsible ──────────────────────── */}
            <div
              className="rounded-xl overflow-hidden"
              style={{ border: '1px solid rgb(241, 245, 249)' }}
            >
              <button
                onClick={() => setQuestionsOpen((o) => !o)}
                className="flex items-center justify-between w-full px-4 py-3 text-[13px] font-semibold text-gray-700"
              >
                <span>Suggested questions (6)</span>
                {questionsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {questionsOpen && (
                <div
                  className="px-4 pb-4 text-[12px] text-gray-500"
                  style={{ borderTop: '1px solid rgb(241, 245, 249)' }}
                >
                  <div className="pt-3 space-y-2">
                    <p>• Walk me through your experience with UK employment law.</p>
                    <p>• How have you handled a redundancy process?</p>
                    <p>• Describe a time you resolved a complex HR dispute.</p>
                    <p>• What is your approach to performance management?</p>
                    <p>• How do you stay current with changes in employment legislation?</p>
                    <p>• Give an example of a successful onboarding programme you designed.</p>
                  </div>
                </div>
              )}
            </div>

            {/* ── Actions ──────────────────────────────────────────────── */}
            {/* PE-215: Reschedule, Cancel and Mark Completed only apply while the interview is still SCHEDULED. */}
            {interview.status === 'SCHEDULED' && (
              <div className="pb-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                  Actions
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full text-[12px] font-semibold flex-1"
                    onClick={() => setRescheduleOpen(true)}
                  >
                    Reschedule
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full text-[12px] font-semibold flex-1"
                    style={{ borderColor: '#DC2626', color: '#DC2626' }}
                    onClick={() => setCancelConfirmOpen(true)}
                  >
                    Cancel Interview
                  </Button>
                </div>
                {canMarkCompleted && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full text-[12px] font-semibold w-full mt-2"
                    style={{ borderColor: '#22C55E', color: '#15803D' }}
                    onClick={() => setCompleteConfirmOpen(true)}
                  >
                    <CheckCircle2 size={14} className="mr-1.5" />
                    Mark Completed
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <ScorecardPanel
        open={scorecardOpen}
        onClose={() => setScorecardOpen(false)}
        interview={scorecardInterview}
        onSubmitted={() => {
          setScorecardSubmitted(true);
          setScorecardOpen(false);
        }}
      />

      <ConfirmDialog
        open={completeConfirmOpen}
        title="Mark this interview as completed?"
        description="Interviewers will be reminded to submit their scorecards."
        confirmLabel="Mark Completed"
        isPending={completeMutation.isPending}
        onConfirm={() =>
          completeMutation.mutate(interview.id, {
            onSuccess: () => {
              setCompleteConfirmOpen(false);
              onClose();
            },
          })
        }
        onClose={() => setCompleteConfirmOpen(false)}
      />

      <RescheduleInterviewDialog
        open={rescheduleOpen}
        interview={interview}
        onClose={() => setRescheduleOpen(false)}
        onRescheduled={onClose}
      />

      <ConfirmDialog
        open={cancelConfirmOpen}
        tone="danger"
        title="Cancel this interview?"
        description="The interview will be marked cancelled and any connected calendar events and meetings will be removed. This cannot be undone."
        confirmLabel="Cancel Interview"
        cancelLabel="Keep Interview"
        isPending={cancelMutation.isPending}
        onConfirm={() =>
          cancelMutation.mutate(interview.id, {
            onSuccess: () => {
              setCancelConfirmOpen(false);
              onClose();
            },
          })
        }
        onClose={() => setCancelConfirmOpen(false)}
      />
    </>
  );
}
