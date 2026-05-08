'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Button,
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
  Card,
} from '@payezy/ui';
import { InterviewTypeSchema } from '@payezy/contracts';
import type { InterviewScheduleResponse, InterviewType } from '@payezy/contracts';
import { fetchAllInterviews } from '../../../../api/interviews';
import { fetchJobs } from '../../../../api/jobs';
import { useAuthStore } from '../../../../stores/authStore';
import { useDateTimeFormat } from '../../../../hooks/useDateTimeFormat';
import { InterviewDetailPanel } from '../AllInterviews/InterviewDetailPanel';

// ── Constants ─────────────────────────────────────────────────────────────────

const HOURS = Array.from({ length: 24 }, (_, i) => i); // 00:00 – 23:00
const HOUR_HEIGHT = 64; // px per hour
const START_HOUR = 0;
const DAY_LABELS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

const TYPE_COLORS: Record<string, { bg: string; color: string }> = {
  PHONE: { bg: '#FEF9C3', color: '#854D0E' },
  VIDEO: { bg: '#DBEAFE', color: '#1D4ED8' },
  IN_PERSON: { bg: '#DCFCE7', color: '#166534' },
  TECHNICAL: { bg: '#EDE9FE', color: '#5B21B6' },
  PANEL: { bg: '#FCE7F3', color: '#9D174D' },
};

function getTypeColor(type: string) {
  return TYPE_COLORS[type] ?? { bg: '#FEFCE8', color: '#92400E' };
}

// ── Types ─────────────────────────────────────────────────────────────────────

interface CalendarEvent {
  id: string;
  dayOffset: number; // 0 = Mon … 6 = Sun
  candidateName: string;
  startHour: number;
  startMin: number;
  durationMinutes: number;
  interviewers: string[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date: Date, n: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function addMonths(date: Date, n: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + n);
  return d;
}

function getMonthCalendarDays(date: Date): Date[] {
  const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
  const startDay = monthStart.getDay();
  const diff = startDay === 0 ? -6 : 1 - startDay;
  const calStart = addDays(monthStart, diff);
  return Array.from({ length: 42 }, (_, i) => addDays(calStart, i));
}

function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function formatMonthYear(date: Date): string {
  return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

function isToday(date: Date): boolean {
  return date.toDateString() === new Date().toDateString();
}

function isWeekend(date: Date): boolean {
  const d = date.getDay();
  return d === 0 || d === 6;
}

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function resolveName(iv: InterviewScheduleResponse): string {
  const r = iv as Record<string, unknown>;
  const first = (r['candidateFirstName'] as string | undefined) ?? '';
  const last = (r['candidateLastName'] as string | undefined) ?? '';
  if (first || last) return `${first} ${last}`.trim();
  return iv.title ?? '—';
}

function toEventsByDate(
  items: InterviewScheduleResponse[],
): Map<string, InterviewScheduleResponse[]> {
  const map = new Map<string, InterviewScheduleResponse[]>();
  for (const iv of items) {
    const k = dateKey(new Date(iv.scheduledAt));
    const list = map.get(k) ?? [];
    list.push(iv);
    map.set(k, list);
  }
  return map;
}

function resolveInterviewerNames(iv: InterviewScheduleResponse): string[] {
  const r = iv as Record<string, unknown>;
  return (r['interviewerNames'] as string[] | undefined) ?? [];
}

function toCalendarEvents(items: InterviewScheduleResponse[], weekStart: Date): CalendarEvent[] {
  const wsTime = new Date(weekStart).setHours(0, 0, 0, 0);
  return items.flatMap((iv) => {
    const dt = new Date(iv.scheduledAt);
    const dayOffset = Math.round((new Date(dt).setHours(0, 0, 0, 0) - wsTime) / 86_400_000);
    if (dayOffset < 0 || dayOffset > 6) return [];
    return [
      {
        id: iv.id ?? '',
        dayOffset,
        candidateName: resolveName(iv),
        startHour: dt.getHours(),
        startMin: dt.getMinutes(),
        durationMinutes: iv.durationMinutes,
        interviewers: resolveInterviewerNames(iv),
      },
    ];
  });
}

function toDayEvents(items: InterviewScheduleResponse[], date: Date): CalendarEvent[] {
  const k = dateKey(date);
  return items
    .filter((iv) => dateKey(new Date(iv.scheduledAt)) === k)
    .map((iv, i) => {
      const dt = new Date(iv.scheduledAt);
      return {
        id: iv.id ?? String(i),
        dayOffset: 0,
        candidateName: resolveName(iv),
        startHour: dt.getHours(),
        startMin: dt.getMinutes(),
        durationMinutes: iv.durationMinutes,
        interviewers: resolveInterviewerNames(iv),
      };
    });
}

// ── EventBlock (used by week + day views) ─────────────────────────────────────

function EventBlock({ ev, onClick }: { ev: CalendarEvent; onClick?: () => void }) {
  const { formatTime } = useDateTimeFormat();
  const top = (ev.startHour - START_HOUR + ev.startMin / 60) * HOUR_HEIGHT;
  const height = Math.max((ev.durationMinutes / 60) * HOUR_HEIGHT, 24);
  const endTotalMin = ev.startHour * 60 + ev.startMin + ev.durationMinutes;
  const endH = Math.floor(endTotalMin / 60);
  const endM = endTotalMin % 60;
  const firstName = ev.interviewers[0] ?? '';
  const extraCount = ev.interviewers.length - 1;
  const startDate = new Date(new Date().setHours(ev.startHour, ev.startMin, 0, 0));
  const endDate = new Date(new Date().setHours(endH, endM, 0, 0));

  return (
    <div
      className="absolute left-1 right-1 rounded overflow-hidden px-1.5 py-1 cursor-pointer hover:opacity-90 transition-opacity"
      onClick={onClick}
      style={{ top, height, background: '#FEFCE8', borderLeft: '3px solid #6366F1' }}
    >
      <div className="text-[11px] font-bold text-gray-800 truncate leading-tight">
        {ev.candidateName}
      </div>
      {height >= 36 && (
        <div className="text-[10px] text-gray-500 leading-tight truncate">
          {formatTime(startDate)} – {formatTime(endDate)}
        </div>
      )}
      {height >= 48 && firstName && (
        <div className="flex items-center gap-1 text-[10px] text-gray-400">
          <span className="truncate">{firstName}</span>
          {extraCount > 0 && (
            <span
              className="shrink-0 font-bold rounded-full px-1 py-0.5 leading-none"
              style={{ background: '#EEF2FF', color: '#4F46E5', fontSize: 9 }}
            >
              +{extraCount}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ── CurrentTimeLine ───────────────────────────────────────────────────────────

function CurrentTimeLine() {
  const [top, setTop] = useState<number | null>(null);

  useEffect(() => {
    function update() {
      const now = new Date();
      const h = now.getHours();
      const m = now.getMinutes();
      if (h < START_HOUR || h >= START_HOUR + HOURS.length) {
        setTop(null);
        return;
      }
      setTop((h - START_HOUR + m / 60) * HOUR_HEIGHT);
    }
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, []);

  if (top === null) return null;

  return (
    <div className="absolute left-0 right-0 z-10 flex items-center" style={{ top }}>
      <div className="w-2 h-2 rounded-full shrink-0" style={{ background: '#EF4444' }} />
      <div className="flex-1 h-px" style={{ background: '#EF4444' }} />
    </div>
  );
}

// ── MonthView ─────────────────────────────────────────────────────────────────

function MonthView({
  items,
  currentDate,
  onSelect,
}: {
  items: InterviewScheduleResponse[];
  currentDate: Date;
  onSelect?: (iv: InterviewScheduleResponse) => void;
}) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const days = getMonthCalendarDays(currentDate);
  const eventsByDate = toEventsByDate(items);

  return (
    <div>
      {/* Day label header */}
      <div
        className="grid"
        style={{ gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid #F1F5F9' }}
      >
        {DAY_LABELS.map((label, i) => (
          <div
            key={label}
            className="py-2 flex justify-center"
            style={{ borderLeft: i > 0 ? '1px solid #F1F5F9' : undefined }}
          >
            <span
              className="text-[10px] font-bold uppercase tracking-wide"
              style={{ color: i >= 5 ? '#D1D5DB' : '#9CA3AF' }}
            >
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* 6-week cell grid */}
      <div className="grid" style={{ gridTemplateColumns: 'repeat(7, 1fr)' }}>
        {days.map((day, i) => {
          const today = isToday(day);
          const inMonth = isSameMonth(day, currentDate);
          const weekend = isWeekend(day);
          const k = dateKey(day);
          const dayItems = eventsByDate.get(k) ?? [];
          const shown = dayItems.slice(0, 3);
          const extra = dayItems.length - 3;
          const overflow = dayItems.slice(3);

          return (
            <div
              key={i}
              className="p-1.5 relative"
              style={{
                minHeight: 96,
                borderBottom: '1px solid #F1F5F9',
                borderRight: i % 7 !== 6 ? '1px solid #F1F5F9' : undefined,
              }}
            >
              {/* Date number */}
              <div className="flex mb-1">
                <div
                  className="w-6 h-6 flex items-center justify-center rounded-full text-[13px] font-bold"
                  style={{
                    background: today ? '#6366F1' : 'transparent',
                    color: today ? 'white' : !inMonth || weekend ? '#D1D5DB' : '#111827',
                  }}
                >
                  {day.getDate()}
                </div>
              </div>

              {/* Event pills */}
              <div className="space-y-0.5">
                {shown.map((iv, j) => {
                  const { bg, color } = getTypeColor(iv.interviewType);
                  return (
                    <div
                      key={iv.id ?? j}
                      className="rounded px-1.5 py-0.5 text-[11px] truncate font-medium cursor-pointer hover:opacity-80"
                      style={{ background: bg, color }}
                      onClick={() => onSelect?.(iv)}
                    >
                      {resolveName(iv)}
                    </div>
                  );
                })}
                {extra > 0 && (
                  <div className="relative">
                    {hoveredKey === k && (
                      <div className="fixed inset-0 z-40" onClick={() => setHoveredKey(null)} />
                    )}
                    <div
                      className="text-[10px] text-gray-500 px-1 font-semibold cursor-pointer hover:text-indigo-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        setHoveredKey(hoveredKey === k ? null : k);
                      }}
                    >
                      +{extra} more
                    </div>
                    {hoveredKey === k && (
                      <div
                        className="absolute left-0 z-50 min-w-45 rounded-xl shadow-xl p-2 space-y-1"
                        style={{ top: '100%', background: 'white', border: '1px solid #E5E7EB' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {overflow.map((iv, j) => {
                          const { bg, color } = getTypeColor(iv.interviewType);
                          return (
                            <div
                              key={iv.id ?? j}
                              className="rounded px-2 py-1 text-[11px] font-medium cursor-pointer hover:opacity-80 truncate"
                              style={{ background: bg, color }}
                              onClick={() => {
                                setHoveredKey(null);
                                onSelect?.(iv);
                              }}
                            >
                              {resolveName(iv)}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── DayView ───────────────────────────────────────────────────────────────────

function DayView({
  items,
  date,
  onSelectId,
}: {
  items: InterviewScheduleResponse[];
  date: Date;
  onSelectId?: (id: string) => void;
}) {
  const { formatTime } = useDateTimeFormat();
  const events = toDayEvents(items, date);
  const isCurrentDay = isToday(date);

  return (
    <div className="overflow-y-auto" style={{ maxHeight: 560 }}>
      <div
        className="grid relative"
        style={{ gridTemplateColumns: '56px 1fr', height: HOURS.length * HOUR_HEIGHT }}
      >
        {/* Hour labels */}
        <div className="relative">
          {HOURS.map((h) => (
            <div
              key={h}
              className="absolute w-full flex items-start justify-end pr-2"
              style={{ top: (h - START_HOUR) * HOUR_HEIGHT, height: HOUR_HEIGHT }}
            >
              <span className="text-[11px] text-gray-400 -mt-2">
                {formatTime(new Date(new Date().setHours(h, 0, 0, 0)))}
              </span>
            </div>
          ))}
        </div>

        {/* Single day column */}
        <div className="relative" style={{ borderLeft: '1px solid #F1F5F9' }}>
          {HOURS.map((h) => (
            <div
              key={h}
              style={{
                position: 'absolute',
                top: (h - START_HOUR) * HOUR_HEIGHT,
                left: 0,
                right: 0,
                height: HOUR_HEIGHT,
                borderTop: '1px solid #F3F4F6',
              }}
            />
          ))}
          {isCurrentDay && <CurrentTimeLine />}
          {events.map((ev, i) => (
            <EventBlock key={ev.id ?? i} ev={ev} onClick={() => onSelectId?.(ev.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

type ViewMode = 'day' | 'week' | 'month';

export default function InterviewsCalendar() {
  const { formatTime, formatDate } = useDateTimeFormat();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<ViewMode>('week');
  const [selectedInterview, setSelectedInterview] = useState<InterviewScheduleResponse | null>(
    null,
  );

  const [jobFilter, setJobFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState<InterviewType | 'all'>('all');

  const tenantId = useAuthStore((s) => s.activeTenantId);

  const { data: jobsData } = useQuery({
    queryKey: ['jobs-list-filter', tenantId],
    queryFn: () => fetchJobs(tenantId!, { limit: 100 }),
    enabled: !!tenantId,
    staleTime: 30_000,
  });
  const jobOptions = jobsData?.data ?? [];

  const { data, isLoading } = useQuery({
    queryKey: ['all-interviews-calendar', tenantId, jobFilter, typeFilter],
    queryFn: () =>
      fetchAllInterviews(tenantId!, {
        ...(jobFilter !== 'all' && { jobPostingId: jobFilter }),
        ...(typeFilter !== 'all' && { interviewType: typeFilter }),
      } as unknown as Parameters<typeof fetchAllInterviews>[1]),
    enabled: !!tenantId,
    staleTime: 30_000,
  });
  const allItems = (data ?? []).filter(
    (iv) => iv.status !== 'CANCELLED' && iv.status !== 'NO_SHOW',
  );

  const weekStart = getWeekStart(currentDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekEvents = toCalendarEvents(allItems, weekStart);
  const todayColIdx = weekDays.findIndex((d) => isToday(d));

  function prev() {
    if (view === 'day') setCurrentDate((d) => addDays(d, -1));
    else if (view === 'week') setCurrentDate((d) => addDays(d, -7));
    else setCurrentDate((d) => addMonths(d, -1));
  }
  function next() {
    if (view === 'day') setCurrentDate((d) => addDays(d, 1));
    else if (view === 'week') setCurrentDate((d) => addDays(d, 7));
    else setCurrentDate((d) => addMonths(d, 1));
  }
  function goToday() {
    setCurrentDate(new Date());
  }

  function handleSelectId(id: string) {
    const iv = allItems.find((x) => x.id === id);
    if (iv) setSelectedInterview(iv);
  }

  const toolbarLabel =
    view === 'day'
      ? `${currentDate.toLocaleDateString('en-GB', { weekday: 'long' })}, ${formatDate(currentDate)}`
      : view === 'week'
        ? `${formatDate(weekStart)} to ${formatDate(addDays(weekStart, 6))}`
        : formatMonthYear(currentDate);

  return (
    <>
      <Card className="rounded-xl overflow-hidden py-0 gap-0">
        {/* ── Toolbar ── */}
        <div
          className="flex items-center justify-between px-4 py-3 flex-wrap gap-3"
          style={{ borderBottom: '1px solid #F1F5F9' }}
        >
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={prev} className="h-7 w-7 rounded-full">
              <ChevronLeft size={14} />
            </Button>
            <span className="text-[14px] font-bold text-gray-900 whitespace-nowrap px-1">
              {toolbarLabel}
            </span>
            <Button variant="ghost" size="icon" onClick={next} className="h-7 w-7 rounded-full">
              <ChevronRight size={14} />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={goToday}
              className="ml-1 h-7 rounded-full text-[12px]"
            >
              Today
            </Button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Select value={jobFilter} onValueChange={setJobFilter}>
              <SelectTrigger className="h-8 w-32 text-[12px]">
                <SelectValue placeholder="All Jobs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Jobs</SelectItem>
                {jobOptions.map((job) => (
                  <SelectItem key={job.id} value={job.id}>
                    {job.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={typeFilter}
              onValueChange={(v) => setTypeFilter(v as InterviewType | 'all')}
            >
              <SelectTrigger className="h-8 w-32 text-[12px]">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {InterviewTypeSchema.options.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t
                      .toLowerCase()
                      .replace(/_/g, ' ')
                      .replace(/\b\w/g, (c) => c.toUpperCase())}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div
              className="flex items-center rounded-lg overflow-hidden"
              style={{ border: '1px solid #E5E7EB' }}
            >
              {(['day', 'week', 'month'] as ViewMode[]).map((v) => (
                <Button
                  key={v}
                  onClick={() => setView(v)}
                  size="sm"
                  className="rounded-none h-8 text-[12px] capitalize"
                  style={{
                    background: view === v ? '#6366F1' : 'white',
                    color: view === v ? 'white' : '#6B7280',
                  }}
                >
                  {v.charAt(0).toUpperCase() + v.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Month view ── */}
        {view === 'month' &&
          (isLoading ? (
            <div className="flex items-center justify-center py-16 text-[13px] text-gray-400">
              Loading…
            </div>
          ) : (
            <MonthView items={allItems} currentDate={currentDate} onSelect={setSelectedInterview} />
          ))}

        {/* ── Day view ── */}
        {view === 'day' &&
          (isLoading ? (
            <div className="flex items-center justify-center py-16 text-[13px] text-gray-400">
              Loading…
            </div>
          ) : (
            <DayView items={allItems} date={currentDate} onSelectId={handleSelectId} />
          ))}

        {/* ── Week view ── */}
        {view === 'week' && (
          <div className="overflow-y-auto" style={{ maxHeight: 560 }}>
            {/* Sticky day header */}
            <div
              className="sticky top-0 z-20 bg-white grid"
              style={{
                gridTemplateColumns: '56px repeat(7, 1fr)',
                borderBottom: '1px solid #F1F5F9',
              }}
            >
              <div />
              {weekDays.map((day, i) => {
                const today = isToday(day);
                const weekend = isWeekend(day);
                return (
                  <div
                    key={i}
                    className="flex flex-col items-center py-2"
                    style={{ borderLeft: '1px solid #F1F5F9' }}
                  >
                    <span
                      className="text-[10px] font-bold uppercase tracking-wide"
                      style={{ color: weekend ? '#D1D5DB' : '#9CA3AF' }}
                    >
                      {DAY_LABELS[i]}
                    </span>
                    <div
                      className="w-7 h-7 flex items-center justify-center rounded-full mt-0.5 text-[14px] font-bold"
                      style={{
                        background: today ? '#6366F1' : 'transparent',
                        color: today ? 'white' : weekend ? '#D1D5DB' : '#111827',
                      }}
                    >
                      {day.getDate()}
                    </div>
                  </div>
                );
              })}
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-16 text-[13px] text-gray-400">
                Loading…
              </div>
            ) : (
              <div
                className="grid relative"
                style={{
                  gridTemplateColumns: '56px repeat(7, 1fr)',
                  height: HOURS.length * HOUR_HEIGHT,
                }}
              >
                {/* Hour labels */}
                <div className="relative">
                  {HOURS.map((h) => (
                    <div
                      key={h}
                      className="absolute w-full flex items-start justify-end px-2"
                      style={{ top: (h - START_HOUR) * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                    >
                      <span className="text-[11px] text-gray-400 -mt-2">
                        {formatTime(new Date(new Date().setHours(h, 0, 0, 0)))}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Day columns */}
                {weekDays.map((day, colIdx) => {
                  const eventsForDay = weekEvents.filter((e) => e.dayOffset === colIdx);
                  const isCurrentDay = isToday(day);
                  return (
                    <div
                      key={colIdx}
                      className="relative"
                      style={{ borderLeft: '1px solid #F1F5F9' }}
                    >
                      {HOURS.map((h) => (
                        <div
                          key={h}
                          style={{
                            position: 'absolute',
                            top: (h - START_HOUR) * HOUR_HEIGHT,
                            left: 0,
                            right: 0,
                            height: HOUR_HEIGHT,
                            borderTop: '1px solid #F3F4F6',
                          }}
                        />
                      ))}
                      {isCurrentDay && todayColIdx === colIdx && <CurrentTimeLine />}
                      {eventsForDay.map((ev, i) => (
                        <EventBlock
                          key={ev.id ?? i}
                          ev={ev}
                          onClick={() => handleSelectId(ev.id)}
                        />
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </Card>

      <InterviewDetailPanel
        interview={selectedInterview}
        onClose={() => setSelectedInterview(null)}
      />
    </>
  );
}
