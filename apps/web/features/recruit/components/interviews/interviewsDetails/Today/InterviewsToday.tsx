'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format, isToday, isTomorrow } from 'date-fns';
import {
  ChevronLeft,
  ChevronRight,
  Phone,
  Video,
  UserRound,
  Code2,
  Users,
  AlertCircle,
  TriangleAlert,
  Clock,
  MapPin,
  CalendarDays,
  type LucideIcon,
} from 'lucide-react';
import { Button, Card, CardContent } from '@payezy/ui';
import type {
  InterviewDashboardItem,
  InterviewScheduleResponse,
  PendingFeedbackItem,
} from '@payezy/contracts';
import { useInterviewSchedule } from '../../../../hooks/useInterviewSchedule';
import { useInterviewActions } from '../../../../hooks/useInterviewActions';
import { useDateTimeFormat } from '../../../../hooks/useDateTimeFormat';
import { useAbility } from '../../../../hooks/useAbility';
import { fetchAllInterviews } from '../../../../api/interviews';
import { useAuthStore } from '../../../../stores/authStore';
import { InterviewDetailPanel } from '../AllInterviews/InterviewDetailPanel';
import ScorecardPanel from '../PendingFeedback/ScorecardPanel';
import ScheduleInterviewPanel from '../../ScheduleInterviewPanel';
import { InterviewStatCards } from './InterviewStatCards';

// ── Helpers ───────────────────────────────────────────────────────────────────

const HOURS = Array.from({ length: 24 }, (_, i) => i); // 00:00..23:00
const HOUR_HEIGHT = 64; // px per hour
const START_HOUR = 0;

function addDays(date: Date, n: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function isSameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString();
}

function calcOverdueDays(scheduledAt: string): number {
  return Math.max(0, Math.floor((Date.now() - new Date(scheduledAt).getTime()) / 86_400_000));
}

// ── Type config ───────────────────────────────────────────────────────────────

const TYPE_ICON: Record<string, LucideIcon> = {
  PHONE: Phone,
  VIDEO: Video,
  IN_PERSON: UserRound,
  TECHNICAL: Code2,
  PANEL: Users,
  ASSESSMENT: Code2,
  TASK: Code2,
  REMINDER: Phone,
};

const TYPE_LABEL: Record<string, string> = {
  PHONE: 'Phone',
  VIDEO: 'Video',
  IN_PERSON: 'In Person',
  TECHNICAL: 'Technical',
  PANEL: 'Panel',
  ASSESSMENT: 'Assessment',
  TASK: 'Task',
  REMINDER: 'Reminder',
};

// ── Upcoming helpers ─────────────────────────────────────────────────────────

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

function avatarColor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = id.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length] ?? '#6366F1';
}

function avatarInitials(first: string, last: string): string {
  return `${(first[0] ?? '').toUpperCase()}${(last[0] ?? '').toUpperCase()}` || '?';
}

function getDateLabel(date: Date): string {
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'd MMM').toUpperCase();
}

function groupByDate(items: InterviewDashboardItem[]): [string, InterviewDashboardItem[]][] {
  const map = new Map<string, InterviewDashboardItem[]>();
  for (const item of items) {
    const key = new Date(item.scheduledAt).toDateString();
    const existing = map.get(key) ?? [];
    existing.push(item);
    map.set(key, existing);
  }
  return Array.from(map.entries());
}

// ── Transformer ───────────────────────────────────────────────────────────────

interface CalendarInterview {
  id: string;
  type: string;
  title: string;
  candidateName: string;
  startHour: number;
  startMin: number;
  durationMinutes: number;
  interviewers: string[];
}

function toCalendarInterview(iv: InterviewScheduleResponse): CalendarInterview {
  const dt = new Date(iv.scheduledAt);
  const r = iv as Record<string, unknown>;
  const first = (r['candidateFirstName'] as string | undefined) ?? '';
  const last = (r['candidateLastName'] as string | undefined) ?? '';
  const candidateName = first || last ? `${first} ${last}`.trim() : '—';
  return {
    id: iv.id,
    type: iv.interviewType,
    title: iv.title ?? TYPE_LABEL[iv.interviewType] ?? iv.interviewType,
    candidateName,
    startHour: dt.getHours(),
    startMin: dt.getMinutes(),
    durationMinutes: iv.durationMinutes,
    interviewers: (r['interviewerNames'] as string[] | undefined) ?? [],
  };
}

// ── InterviewBlock ────────────────────────────────────────────────────────────

function InterviewBlock({ iv, onClick }: { iv: CalendarInterview; onClick?: () => void }) {
  const { formatTimeParts } = useDateTimeFormat();
  const top = (iv.startHour - START_HOUR + iv.startMin / 60) * HOUR_HEIGHT;
  const height = Math.max((iv.durationMinutes / 60) * HOUR_HEIGHT, 48);
  const endMin = iv.startMin + iv.durationMinutes;
  const endHour = iv.startHour + Math.floor(endMin / 60);
  const endMinRem = endMin % 60;
  const TypeIcon = TYPE_ICON[iv.type] ?? Phone;

  return (
    <div
      className="absolute rounded-lg overflow-hidden px-3 py-2 cursor-pointer hover:brightness-95 transition-all"
      onClick={onClick}
      style={{
        top,
        left: 56,
        right: 8,
        height,
        background: '#FEFCE8',
        borderLeft: '3px solid #6366F1',
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0"
            style={{ background: '#EFF6FF', color: '#3B82F6' }}
          >
            <TypeIcon size={9} />
            {TYPE_LABEL[iv.type] ?? iv.type}
          </span>
        </div>
        <AlertCircle size={14} style={{ color: '#F59E0B' }} className="shrink-0 mt-0.5" />
      </div>
      <div className="text-[13px] font-bold text-gray-800 mt-1 leading-snug truncate">
        {iv.title} — {iv.candidateName}
      </div>
      <div className="text-[11px] text-gray-500 mt-0.5">
        {formatTimeParts(iv.startHour, iv.startMin)} – {formatTimeParts(endHour, endMinRem)}
      </div>
      {iv.interviewers.length > 0 && (
        <div className="text-[11px] text-gray-400 mt-0.5">With: {iv.interviewers.join(', ')}</div>
      )}
    </div>
  );
}

// ── DayCalendarView ───────────────────────────────────────────────────────────

function DayCalendarView({
  date,
  interviews,
  isLoading,
  onPrev,
  onNext,
  onToday,
  onSelectId,
  onSchedule,
}: {
  date: Date;
  interviews: CalendarInterview[];
  isLoading: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onSelectId?: (id: string) => void;
  onSchedule?: () => void;
}) {
  const { formatLongDate, formatTimeParts } = useDateTimeFormat();
  const isToday = isSameDay(date, new Date());

  return (
    <div
      className="flex-1 bg-white rounded-xl overflow-hidden"
      style={{ border: '1px solid #F1F5F9', minWidth: 0 }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-3"
        style={{ borderBottom: '1px solid #F1F5F9' }}
      >
        <div className="flex items-center gap-2">
          <span className="text-[15px] font-bold text-gray-900">{formatLongDate(date)}</span>
          <span className="text-[13px] text-gray-400 font-medium">
            {isLoading
              ? '…'
              : `${interviews.length} interview${interviews.length !== 1 ? 's' : ''}`}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={onPrev} className="h-7 w-7 rounded-full">
            <ChevronLeft size={14} />
          </Button>
          <Button
            onClick={onToday}
            size="sm"
            className="rounded-full text-[12px] font-bold h-7"
            style={{
              background: isToday ? '#6366F1' : '#F3F4F6',
              color: isToday ? 'white' : '#374151',
            }}
          >
            Today
          </Button>
          <Button variant="ghost" size="icon" onClick={onNext} className="h-7 w-7 rounded-full">
            <ChevronRight size={14} />
          </Button>
        </div>
      </div>

      {/* Time grid / Empty state */}
      {!isLoading && interviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
            style={{ background: '#F3F4F6' }}
          >
            <CalendarDays size={28} style={{ color: '#9CA3AF' }} />
          </div>
          <div className="text-[15px] font-bold text-gray-900 mb-1">No interviews today</div>
          <div className="text-[13px] text-gray-400 mb-5">
            Use the button above to schedule an interview
          </div>
          {onSchedule && (
            <Button className="rounded-full text-[13px] font-bold px-5" onClick={onSchedule}>
              Schedule Interview
            </Button>
          )}
        </div>
      ) : (
        <div className="overflow-y-auto" style={{ maxHeight: 576 }}>
          <div className="relative" style={{ height: HOURS.length * HOUR_HEIGHT }}>
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center text-[13px] text-gray-400">
                Loading…
              </div>
            )}
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="absolute w-full flex items-start"
                style={{ top: (hour - START_HOUR) * HOUR_HEIGHT, height: HOUR_HEIGHT }}
              >
                <span
                  className="text-[11px] text-gray-400 select-none pt-1 pr-3 text-right"
                  style={{ width: 52 }}
                >
                  {formatTimeParts(hour, 0)}
                </span>
                <div className="flex-1 border-t border-gray-100 h-full" />
              </div>
            ))}
            {interviews.map((iv, idx) => (
              <InterviewBlock key={iv.id ?? idx} iv={iv} onClick={() => onSelectId?.(iv.id)} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Sidebar ───────────────────────────────────────────────────────────────────

function Sidebar({
  upcoming,
  pendingFeedback,
  loadingSchedule,
  loadingActions,
}: {
  upcoming: InterviewDashboardItem[];
  pendingFeedback: PendingFeedbackItem[];
  loadingSchedule: boolean;
  loadingActions: boolean;
}) {
  const { formatTime } = useDateTimeFormat();
  const [scorecardInterview, setScorecardInterview] = useState<{
    id: string;
    title: string;
    interview_type: string;
    round: number;
    status: string;
    scorecard_submitted: boolean;
    scheduled_at: string;
    interviewer_id: string;
    applicants?: { first_name: string; last_name: string } | null;
    jobs?: { title: string } | null;
  } | null>(null);

  function openScorecard(p: PendingFeedbackItem) {
    setScorecardInterview({
      id: p.interviewId,
      title: `${p.interviewType.charAt(0)}${p.interviewType.slice(1).toLowerCase()} Interview`,
      interview_type: p.interviewType.toLowerCase(),
      round: 1,
      status: 'completed',
      scorecard_submitted: false,
      scheduled_at: p.scheduledAt,
      interviewer_id: p.interviewerId,
      applicants: { first_name: p.candidateFirstName, last_name: p.candidateLastName },
      jobs: { title: p.jobTitle },
    });
  }

  return (
    <div className="space-y-3">
      {/* Upcoming */}
      <Card className="py-0 gap-0">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black text-gray-400 uppercase tracking-wide">
              Upcoming
            </span>
            <Link href="/recruit/interviews/all-interviews">
              <Button
                variant="ghost"
                size="sm"
                className="text-[12px] font-semibold h-auto p-0"
                style={{ color: '#6366F1' }}
              >
                View all →
              </Button>
            </Link>
          </div>

          {loadingSchedule ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2].map((i) => (
                <div key={i} className="rounded-xl p-3 border border-gray-100">
                  <div className="flex gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-gray-200 shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 w-3/4 rounded bg-gray-200" />
                      <div className="h-2.5 w-1/2 rounded bg-gray-100" />
                      <div className="h-4 w-16 rounded bg-gray-100" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : upcoming.length === 0 ? (
            <div className="text-[12px] text-gray-400 text-center py-6">
              No upcoming interviews scheduled
            </div>
          ) : (
            <div className="space-y-4">
              {groupByDate(upcoming).map(([dateKey, items]) => (
                <div key={dateKey}>
                  <p
                    className="text-[10px] font-black uppercase tracking-widest mb-2 px-0.5"
                    style={{ color: '#6366F1' }}
                  >
                    {getDateLabel(new Date(dateKey))}
                  </p>
                  <div className="space-y-2">
                    {items.map((iv, idx) => {
                      const dt = new Date(iv.scheduledAt);
                      const name = `${iv.candidateFirstName} ${iv.candidateLastName}`.trim();
                      const TypeIcon = TYPE_ICON[iv.interviewType] ?? Phone;
                      const typeLabel = TYPE_LABEL[iv.interviewType] ?? iv.interviewType;
                      const bg = avatarColor(iv.candidateId);
                      const inits = avatarInitials(iv.candidateFirstName, iv.candidateLastName);
                      const locationText = iv.location ?? (iv.meetingUrl ? 'Meet link' : null);

                      return (
                        <div
                          key={iv.interviewId ?? idx}
                          className="rounded-xl p-3"
                          style={{
                            borderLeft: '3px solid #6366F1',
                            background: '#fff',
                            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                            border: '1px solid #F1F5F9',
                            borderLeftWidth: 3,
                            borderLeftColor: '#6366F1',
                          }}
                        >
                          <div className="flex items-start gap-2.5">
                            {/* Avatar */}
                            <div
                              className="w-9 h-9 rounded-full flex items-center justify-center text-white text-[11px] font-bold shrink-0"
                              style={{ background: bg }}
                            >
                              {inits}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              {/* Row 1: name + time */}
                              <div className="flex items-center justify-between gap-1">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className="text-[13px] font-bold text-gray-900 truncate">
                                    {name}
                                  </span>
                                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 shrink-0" />
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <Clock size={10} className="text-gray-400" />
                                  <span className="text-[13px] font-bold text-gray-800">
                                    {formatTime(dt)}
                                  </span>
                                </div>
                              </div>

                              {/* Row 2: type label + duration */}
                              <div className="flex items-center justify-between mt-0.5">
                                <span className="text-[12px] text-gray-500">{typeLabel}</span>
                                <span
                                  className="text-[10px] font-semibold rounded px-1.5 py-0.5 shrink-0"
                                  style={{ background: '#F1F5F9', color: '#64748B' }}
                                >
                                  {iv.durationMinutes}m
                                </span>
                              </div>

                              {/* Row 3: type badge + location */}
                              <div className="flex items-center justify-between mt-1.5 gap-1">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span
                                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold shrink-0"
                                    style={{ background: '#EFF6FF', color: '#3B82F6' }}
                                  >
                                    <TypeIcon size={9} />
                                    {typeLabel}
                                  </span>
                                  {iv.jobTitle && (
                                    <span className="text-[11px] text-gray-400 truncate">
                                      {iv.jobTitle}
                                    </span>
                                  )}
                                </div>
                                {locationText && (
                                  <div className="flex items-center gap-1 shrink-0">
                                    <MapPin size={10} className="text-gray-400" />
                                    <span className="text-[10px] text-gray-400">
                                      {locationText}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pending Feedback */}
      <Card className="py-0 gap-0">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black text-gray-400 uppercase tracking-wide">
                Pending Feedback
              </span>
              {!loadingActions && pendingFeedback.length > 0 && (
                <span
                  className="text-[10px] font-black text-white rounded-full px-1.5 py-0.5 leading-none"
                  style={{ background: '#EF4444' }}
                >
                  {pendingFeedback.length}
                </span>
              )}
            </div>
            <Link href="/recruit/interviews/pending-feedback">
              <Button
                variant="ghost"
                size="sm"
                className="text-[12px] font-semibold h-auto p-0"
                style={{ color: '#6366F1' }}
              >
                View all →
              </Button>
            </Link>
          </div>
          {loadingActions ? (
            <div className="text-[12px] text-gray-400 text-center py-6">Loading…</div>
          ) : pendingFeedback.length === 0 ? (
            <div className="text-[12px] text-gray-400 text-center py-6">No pending feedback</div>
          ) : (
            <div className="space-y-3">
              {pendingFeedback.map((p, idx) => {
                const candidateName = `${p.candidateFirstName} ${p.candidateLastName}`.trim();
                const overdueDays = calcOverdueDays(p.scheduledAt);
                return (
                  <div
                    key={p.scorecardId ?? idx}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-[13px] font-bold text-gray-800 truncate">
                          {candidateName}
                        </div>
                        <div
                          className="flex items-center gap-1 shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold"
                          style={{ background: '#FEF2F2', color: '#DC2626' }}
                        >
                          <TriangleAlert size={9} />
                          {overdueDays}d overdue
                        </div>
                      </div>
                      <div className="text-[11px] text-gray-400 mt-0.5 truncate">{p.jobTitle}</div>
                      <div className="text-[11px] text-gray-600 font-semibold mt-0.5 truncate">
                        Feedback from: {p.interviewerName}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      className="shrink-0 rounded-full text-[12px] font-bold text-white h-8 ml-2"
                      style={{ background: '#6366F1' }}
                      onClick={() => openScorecard(p)}
                    >
                      Submit
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <ScorecardPanel
        open={scorecardInterview !== null}
        onClose={() => setScorecardInterview(null)}
        interview={scorecardInterview}
        onSubmitted={() => setScorecardInterview(null)}
      />
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function InterviewsToday() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedInterview, setSelectedInterview] = useState<InterviewScheduleResponse | null>(
    null,
  );
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const tenantId = useAuthStore((s) => s.activeTenantId);
  // PE-402: only expose the Schedule Interview affordance with create permission.
  const canScheduleInterview = useAbility().can('create', 'Interview');

  const { data: schedule, isLoading: loadingSchedule } = useInterviewSchedule();
  const { data: actions, isLoading: loadingActions } = useInterviewActions();
  const { data: allData, isLoading: loadingAll } = useQuery({
    queryKey: ['all-interviews-calendar', tenantId],
    queryFn: () => fetchAllInterviews(tenantId!),
    enabled: !!tenantId,
    staleTime: 30_000,
  });

  // Use all-interviews data for the calendar so forward/back navigation works for any date.
  // Exclude CANCELLED and NO_SHOW — they should not appear as calendar blocks.
  const displayInterviews = (allData ?? [])
    .filter(
      (iv) =>
        isSameDay(new Date(iv.scheduledAt), currentDate) &&
        iv.status !== 'CANCELLED' &&
        iv.status !== 'NO_SHOW',
    )
    .map(toCalendarInterview);

  const upcoming = schedule?.upcoming ?? [];
  const pendingFeedback = actions?.pendingFeedback ?? [];

  function handleSelectId(id: string) {
    const iv = (allData ?? []).find((x) => x.id === id);
    if (iv) setSelectedInterview(iv);
  }

  return (
    <div className="space-y-4">
      <InterviewStatCards />

      <div className="grid grid-cols-4 gap-4 items-start">
        <div className="col-span-3">
          <DayCalendarView
            date={currentDate}
            interviews={displayInterviews}
            isLoading={loadingAll}
            onPrev={() => setCurrentDate((d) => addDays(d, -1))}
            onNext={() => setCurrentDate((d) => addDays(d, 1))}
            onToday={() => setCurrentDate(new Date())}
            onSelectId={handleSelectId}
            {...(canScheduleInterview ? { onSchedule: () => setScheduleOpen(true) } : {})}
          />
        </div>
        <Sidebar
          upcoming={upcoming}
          pendingFeedback={pendingFeedback}
          loadingSchedule={loadingSchedule}
          loadingActions={loadingActions}
        />
      </div>

      <InterviewDetailPanel
        interview={selectedInterview}
        onClose={() => setSelectedInterview(null)}
      />

      {canScheduleInterview && (
        <ScheduleInterviewPanel
          open={scheduleOpen}
          onClose={() => setScheduleOpen(false)}
          onScheduled={() => setScheduleOpen(false)}
        />
      )}
    </div>
  );
}
