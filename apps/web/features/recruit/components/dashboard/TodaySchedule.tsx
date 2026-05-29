'use client';
import { Video, Building2, Phone, Users, ExternalLink, Clock, CalendarX } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { InterviewDashboardItem } from '@payezy/contracts';
import { useDateTimeFormat } from '@/features/recruit/hooks/useDateTimeFormat';
import { useDashboardViewStore } from '../../stores/dashboardViewStore';

// PE-303: deterministic per-consultant colour coding in team view.
// Hash is stable for the same userId — same border colour on every render.
const CONSULTANT_COLORS = [
  '#6366f1', '#f59e0b', '#10b981', '#3b82f6',
  '#ef4444', '#8b5cf6', '#ec4899',
] as const;

function consultantColor(userId: string): string {
  const hash = [...userId].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return CONSULTANT_COLORS[hash % CONSULTANT_COLORS.length] ?? '#6366f1';
}

const TYPE_CONFIG: Record<
  string,
  { icon: typeof Video; color: string; bg: string; label: string; border: string }
> = {
  video: { icon: Video, color: '#0EA5E9', bg: '#EFF6FF', label: 'Video', border: '#0EA5E9' },
  in_person: {
    icon: Building2,
    color: '#15803D',
    bg: '#F0FDF4',
    label: 'On-site',
    border: '#22C55E',
  },
  phone: { icon: Phone, color: '#B45309', bg: '#FFFBEB', label: 'Phone', border: '#F59E0B' },
  panel: { icon: Users, color: '#7C3AED', bg: '#F5F3FF', label: 'Panel', border: '#8B5CF6' },
  technical: {
    icon: Video,
    color: '#DC2626',
    bg: '#FEF2F2',
    label: 'Technical',
    border: '#EF4444',
  },
  assessment: {
    icon: Users,
    color: '#0369A1',
    bg: '#F0F9FF',
    label: 'Assessment',
    border: '#0EA5E9',
  },
  task: { icon: Clock, color: '#6B7280', bg: '#F9FAFB', label: 'Task', border: '#9CA3AF' },
  reminder: { icon: Clock, color: '#6B7280', bg: '#F9FAFB', label: 'Reminder', border: '#9CA3AF' },
};

function isNowBetween(start: string, durationMins = 60) {
  const now = Date.now();
  const s = new Date(start).getTime();
  return now >= s && now < s + durationMins * 60000;
}

function isPast(isoStr: string) {
  return new Date(isoStr).getTime() < Date.now();
}

export default function TodaySchedule({
  todayInterviews = [],
  loading,
}: {
  todayInterviews?: InterviewDashboardItem[];
  loading: boolean;
}) {
  const router = useRouter();
  const { formatTime } = useDateTimeFormat();
  const isTeamMode = useDashboardViewStore((s) => s.scope === 'team');

  return (
    <div
      className="rounded-modal overflow-hidden"
      style={{ background: 'white', border: '1.5px solid #F1F5F9' }}
    >
      <div className="flex items-center gap-2 px-5 pt-5 pb-0 mb-3">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)' }}
        >
          <Clock size={15} style={{ color: '#1D4ED8' }} />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[15px] font-bold text-gray-800">Today's Schedule</span>
          <p className="text-[11px] font-medium text-gray-400 mt-0.5">
            {new Date().toLocaleDateString('en-GB', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </p>
        </div>
        {!loading && todayInterviews.length > 0 && (
          <span
            className="text-[11px] font-bold px-2 py-0.5 rounded-full"
            style={{ background: '#EFF6FF', color: '#1D4ED8' }}
          >
            {todayInterviews.length} today
          </span>
        )}
      </div>

      <div className="px-5 pt-3 pb-3">
        {loading ? (
          <div className="space-y-3 py-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3 animate-pulse">
                <div className="w-12 h-4 bg-gray-200 rounded shrink-0" />
                <div className="flex-1 h-14 bg-gray-100 rounded-xl" />
              </div>
            ))}
          </div>
        ) : todayInterviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
              style={{ background: 'linear-gradient(135deg,#F8FAFF,#EFF6FF)' }}
            >
              <CalendarX size={22} style={{ color: '#93C5FD' }} />
            </div>
            <p className="text-[13px] font-semibold text-gray-500">
              {isTeamMode ? 'No team interviews today' : 'No interviews today'}
            </p>
            <p className="text-[11px] text-gray-400 mt-0.5">
              {isTeamMode
                ? 'No interviews scheduled for the team today'
                : 'Your schedule is clear for today'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {todayInterviews.map((iv) => {
              const cfg = TYPE_CONFIG[iv.interviewType.toLowerCase()] ?? TYPE_CONFIG['video']!;
              const Icon = cfg.icon;
              const active = isNowBetween(iv.scheduledAt, iv.durationMinutes);
              const past = isPast(iv.scheduledAt);
              const candidateName = `${iv.candidateFirstName} ${iv.candidateLastName}`;
              const initials = `${iv.candidateFirstName[0] ?? ''}${iv.candidateLastName[0] ?? ''}`;

              return (
                <div
                  key={iv.interviewId}
                  className="flex items-center gap-3 rounded-xl cursor-pointer transition-all duration-200 overflow-hidden"
                  style={{
                    background: past ? '#FAFAFA' : 'white',
                    border: `1.5px solid ${active ? cfg.border : past ? '#E5E7EB' : cfg.border + '55'}`,
                    boxShadow: active
                      ? `0 2px 12px 0 ${cfg.border}30`
                      : '0 1px 3px 0 rgba(0,0,0,0.04)',
                    opacity: past && !active ? 0.65 : 1,
                  }}
                  onClick={() => router.push('/recruit/interviews')}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = `0 4px 16px 0 ${cfg.border}40`;
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = active
                      ? `0 2px 12px 0 ${cfg.border}30`
                      : '0 1px 3px 0 rgba(0,0,0,0.04)';
                    e.currentTarget.style.transform = 'none';
                  }}
                >
                  {/* PE-303: in team mode, left border uses per-consultant colour so
                      the manager can visually identify whose interview it is at a glance. */}
                  <div
                    className="w-1 self-stretch shrink-0 rounded-l-xl"
                    style={{
                      background: past
                        ? '#E5E7EB'
                        : isTeamMode && iv.interviewerIds && iv.interviewerIds[0]
                          ? consultantColor(iv.interviewerIds[0])
                          : cfg.border,
                      minWidth: 4,
                    }}
                  />
                  <div className="shrink-0 text-right py-3" style={{ minWidth: 40 }}>
                    <div
                      className="text-[13px] font-black"
                      style={{ color: past ? '#9CA3AF' : '#1E293B' }}
                    >
                      {formatTime(iv.scheduledAt)}
                    </div>
                    <div className="text-[10px] font-semibold mt-0.5" style={{ color: cfg.color }}>
                      {iv.durationMinutes}m
                    </div>
                  </div>
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-[12px] font-black"
                    style={{
                      background: cfg.bg,
                      color: cfg.color,
                      border: `1.5px solid ${cfg.border}30`,
                    }}
                  >
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0 py-3">
                    <div className="text-[13px] font-bold text-gray-900 truncate">
                      {candidateName}
                    </div>
                    <div className="text-[11px] truncate mt-0.5" style={{ color: '#64748B' }}>
                      {iv.jobTitle}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 pr-3">
                    <span
                      className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-lg"
                      style={{ background: cfg.bg, color: cfg.color }}
                    >
                      <Icon size={10} />
                      {cfg.label}
                    </span>
                    {active && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-green-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
                        Live
                      </span>
                    )}
                    <button
                      className="text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all"
                      style={{
                        background: active ? cfg.border : cfg.bg,
                        color: active ? '#fff' : cfg.color,
                        border: `1px solid ${cfg.border}55`,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push('/recruit/interviews');
                      }}
                    >
                      {active ? 'Join' : 'View'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="px-5 py-3 border-t border-gray-100">
        <button
          onClick={() => router.push('/recruit/interviews/calendar')}
          className="flex items-center gap-1.5 text-[12px] font-semibold text-blue-600 hover:text-blue-700 transition-colors"
        >
          View full calendar <ExternalLink size={11} />
        </button>
      </div>
    </div>
  );
}
