'use client';
import {
  UserPlus,
  ArrowRight,
  Mail,
  MessageCircle,
  Calendar,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';

const EVENT_CONFIGS = {
  applied: { color: '#1D4ED8', bg: '#EFF6FF', Icon: UserPlus },
  stage_change: { color: '#10B981', bg: '#F0FDF4', Icon: ArrowRight },
  email: { color: '#F59E0B', bg: '#FFFBEB', Icon: Mail },
  comment: { color: '#8B5CF6', bg: '#F5F3FF', Icon: MessageCircle },
  event: { color: '#22C55E', bg: '#F0FDF4', Icon: Calendar },
  disqualified: { color: '#EF4444', bg: '#FEF2F2', Icon: AlertTriangle },
  hired: { color: '#22C55E', bg: '#F0FDF4', Icon: CheckCircle },
} as const;

type EventType = keyof typeof EVENT_CONFIGS;

interface TimelineItem {
  type: EventType;
  date: string;
  title: string;
  desc?: string;
  badge?: string;
  badgeColor?: { bg: string; color: string };
}

const DUMMY_TIMELINE: TimelineItem[] = [
  {
    type: 'applied',
    date: '2026-03-08T11:00:00Z',
    title: 'Applied for Senior Frontend Engineer',
    desc: 'via LinkedIn',
  },
  {
    type: 'email',
    date: '2026-03-09T10:30:00Z',
    title: 'Email sent: Application received — next steps',
    desc: 'Sent by team member',
    badge: 'Opened (2 times)',
    badgeColor: { bg: '#DCFCE7', color: '#15803D' },
  },
  {
    type: 'stage_change',
    date: '2026-03-10T14:00:00Z',
    title: 'Moved to Screening',
    desc: 'Stage updated by recruiter',
  },
  {
    type: 'event',
    date: '2026-03-12T09:00:00Z',
    title: 'Video call scheduled: Initial Screening',
    desc: 'Thu 12 Mar at 09:00',
    badge: 'Completed',
    badgeColor: { bg: '#DCFCE7', color: '#15803D' },
  },
  {
    type: 'comment',
    date: '2026-03-12T11:15:00Z',
    title: 'Comment added',
    desc: 'Alex Johnson: "Strong communication skills, good technical background. Worth progressing to panel interview."',
  },
  {
    type: 'stage_change',
    date: '2026-03-14T10:00:00Z',
    title: 'Moved to Panel Interview',
    desc: 'Stage updated by recruiter',
  },
  {
    type: 'event',
    date: '2026-03-18T13:00:00Z',
    title: 'Video call scheduled: Panel Interview',
    desc: 'Wed 18 Mar at 13:00',
    badge: 'Scheduled',
    badgeColor: { bg: '#EFF6FF', color: '#1D4ED8' },
  },
];

function relativeTime(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function ApplicationsTimeline({ applicantId: _applicantId }: { applicantId: string }) {
  return (
    <div className="p-6">
      <div className="relative">
        <div className="absolute left-5 top-0 bottom-0 w-px" style={{ background: '#E5E7EB' }} />
        <div className="space-y-5">
          {DUMMY_TIMELINE.map((item, i) => {
            const cfg = EVENT_CONFIGS[item.type] ?? EVENT_CONFIGS.applied;
            const Icon = cfg.Icon;
            return (
              <div
                key={i}
                className="flex items-start gap-4 relative"
                style={{
                  animation: `pipelineFadeUp 0.3s ease both`,
                  animationDelay: `${i * 30}ms`,
                }}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10"
                  style={{ background: cfg.bg, border: `2px solid ${cfg.color}` }}
                >
                  <Icon size={13} style={{ color: cfg.color }} />
                </div>
                <div className="flex-1 pt-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-[13px] font-semibold text-gray-800 leading-snug">
                      {item.title}
                    </div>
                    <span className="text-[11px] text-gray-400 whitespace-nowrap shrink-0">
                      {relativeTime(item.date)}
                    </span>
                  </div>
                  {item.desc && (
                    <div className="text-[12px] text-gray-500 mt-0.5 leading-relaxed">
                      {item.desc}
                    </div>
                  )}
                  {item.badge && item.badgeColor && (
                    <span
                      className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-1"
                      style={{ background: item.badgeColor.bg, color: item.badgeColor.color }}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

