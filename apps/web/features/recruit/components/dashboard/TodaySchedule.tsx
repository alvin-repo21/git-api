'use client';
import { Video, Building2, Phone, Users, ExternalLink, Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';

const TYPE_CONFIG = {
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
};

function formatTime(isoStr: string) {
  return new Date(isoStr).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function isNowBetween(start: string, durationMins = 60) {
  const now = Date.now();
  const s = new Date(start).getTime();
  return now >= s && now < s + durationMins * 60000;
}

function isPast(isoStr: string) {
  return new Date(isoStr).getTime() < Date.now();
}

function buildSampleInterviews() {
  const today = new Date();
  const d = (h: number, m: number) =>
    new Date(today.getFullYear(), today.getMonth(), today.getDate(), h, m).toISOString();
  return [
    {
      id: 's1',
      interview_type: 'video',
      scheduled_at: d(9, 30),
      duration_minutes: 45,
      applicants: { first_name: 'Sarah', last_name: 'Mitchell' },
      jobs: { title: 'Senior Frontend Engineer' },
    },
    {
      id: 's2',
      interview_type: 'phone',
      scheduled_at: d(11, 0),
      duration_minutes: 30,
      applicants: { first_name: 'James', last_name: 'Carter' },
      jobs: { title: 'Product Manager' },
    },
    {
      id: 's3',
      interview_type: 'panel',
      scheduled_at: d(14, 0),
      duration_minutes: 90,
      applicants: { first_name: 'Priya', last_name: 'Sharma' },
      jobs: { title: 'Engineering Manager' },
    },
    {
      id: 's4',
      interview_type: 'technical',
      scheduled_at: d(15, 30),
      duration_minutes: 60,
      applicants: { first_name: 'Marcus', last_name: 'Lee' },
      jobs: { title: 'Backend Engineer' },
    },
    {
      id: 's5',
      interview_type: 'in_person',
      scheduled_at: d(17, 0),
      duration_minutes: 60,
      applicants: { first_name: 'Olivia', last_name: 'Brooks' },
      jobs: { title: 'UX Designer' },
    },
  ];
}

interface Interview {
  id: string;
  interview_type: string;
  scheduled_at: string;
  duration_minutes: number;
  applicants: { first_name: string; last_name: string } | null;
  jobs?: { title: string };
}

export default function TodaySchedule({ todayInterviews = [], tomorrowInterviews = [], loading }: { todayInterviews?: Interview[]; tomorrowInterviews?: Interview[]; loading: boolean }) {
  const router = useRouter();
  const isSample = todayInterviews.length === 0 && !loading;
  const displayInterviews = isSample ? buildSampleInterviews() : todayInterviews;

  return (
    <div
      className="rounded-modal overflow-hidden"
      style={{ background: 'white', border: '1.5px solid #F1F5F9' }}
    >
      <div className="flex items-center gap-2 px-5 pt-5 pb-0 mb-3">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)' }}
        >
          <Clock size={15} style={{ color: '#1D4ED8' }} />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[14px] font-black text-gray-800">Today's Schedule</span>
          <p className="text-[11px] font-medium text-gray-400 mt-0.5">
            {new Date().toLocaleDateString('en-GB', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </p>
        </div>
        {isSample ? (
          <span
            className="text-[11px] font-bold px-2 py-0.5 rounded-full"
            style={{ background: '#FEF3C7', color: '#92400E' }}
          >
            Sample
          </span>
        ) : (
          displayInterviews.length > 0 && (
            <span
              className="text-[11px] font-bold px-2 py-0.5 rounded-full"
              style={{ background: '#EFF6FF', color: '#1D4ED8' }}
            >
              {displayInterviews.length} today
            </span>
          )
        )}
      </div>

      <div className="px-5 pt-3 pb-3" style={{ background: 'white' }}>
        {loading ? (
          <div className="space-y-3 py-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3 animate-pulse">
                <div className="w-12 h-4 bg-gray-200 rounded shrink-0" />
                <div className="flex-1 h-14 bg-gray-100 rounded-xl" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {isSample && (
              <p className="text-[11px] text-amber-600 font-medium mb-1 px-1">
                No interviews scheduled — here's what your day could look like:
              </p>
            )}
            {displayInterviews.map((iv) => {
              const cfg = TYPE_CONFIG[iv.interview_type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.video;
              const Icon = cfg.icon;
              const active = isNowBetween(iv.scheduled_at, iv.duration_minutes || 60);
              const past = isPast(iv.scheduled_at);
              const candidateName = iv.applicants
                ? `${iv.applicants.first_name} ${iv.applicants.last_name}`
                : 'Candidate';
              const initials = iv.applicants
                ? `${iv.applicants.first_name[0]}${iv.applicants.last_name[0]}`
                : '?';
              const duration = iv.duration_minutes ? `${iv.duration_minutes}m` : '60m';

              return (
                <div
                  key={iv.id}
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
                  <div
                    className="w-1 self-stretch shrink-0 rounded-l-xl"
                    style={{ background: past ? '#E5E7EB' : cfg.border, minWidth: 4 }}
                  />
                  <div className="shrink-0 text-right py-3" style={{ minWidth: 40 }}>
                    <div
                      className="text-[13px] font-black"
                      style={{ color: past ? '#9CA3AF' : '#1E293B' }}
                    >
                      {formatTime(iv.scheduled_at)}
                    </div>
                    <div className="text-[10px] font-semibold mt-0.5" style={{ color: cfg.color }}>
                      {duration}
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
                      {iv.jobs?.title || 'Interview'}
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

      {tomorrowInterviews.length > 0 && !loading && (
        <div
          className="px-5 pb-4"
          style={{
            borderTop: '1px solid #DBEAFE',
            paddingTop: 12,
            marginTop: 4,
            background: '#F8FAFF',
          }}
        >
          <div className="text-[11px] font-black text-gray-400 uppercase tracking-wide mb-2">
            Tomorrow
          </div>
          <div className="space-y-1.5">
            {tomorrowInterviews.slice(0, 2).map((iv) => {
              const cfg = TYPE_CONFIG[iv.interview_type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.video;
              const candidateName = iv.applicants
                ? `${iv.applicants.first_name} ${iv.applicants.last_name}`
                : 'Candidate';
              return (
                <div
                  key={iv.id}
                  className="flex items-center gap-2 text-[12px] text-gray-500 cursor-pointer hover:text-gray-700 transition-colors"
                  onClick={() => router.push('/recruit/interviews')}
                >
                  <span className="font-bold text-gray-400">{formatTime(iv.scheduled_at)}</span>
                  <span className="truncate">{candidateName}</span>
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded ml-auto shrink-0"
                    style={{ background: cfg.bg, color: cfg.color }}
                  >
                    {cfg.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="px-5 py-3 border-t border-gray-100">
        <button
          onClick={() => router.push('/recruit/interviews')}
          className="flex items-center gap-1.5 text-[12px] font-semibold text-blue-600 hover:text-blue-700 transition-colors"
        >
          View full calendar <ExternalLink size={11} />
        </button>
      </div>
    </div>
  );
}
