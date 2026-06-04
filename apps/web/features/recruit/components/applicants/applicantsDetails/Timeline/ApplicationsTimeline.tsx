'use client';

import { UserPlus, ArrowRight, Activity } from 'lucide-react';
import type { TimelineItem as ApiTimelineItem } from '@payezy/contracts';
import { useApplicantDetail } from '../../../../hooks/useApplicantDetail';

const EVENT_CONFIGS = {
  applied: { color: '#1D4ED8', bg: '#EFF6FF', Icon: UserPlus },
  stage_change: { color: '#10B981', bg: '#F0FDF4', Icon: ArrowRight },
  activity: { color: '#6366F1', bg: '#EEF2FF', Icon: Activity },
} as const;

type EventType = keyof typeof EVENT_CONFIGS;

interface DisplayItem {
  id: string;
  type: EventType;
  date: string;
  title: string;
  desc?: string | undefined;
}

function relativeTime(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function ApplicationsTimeline({ applicantId }: { applicantId: string }) {
  const { data, isLoading, isError } = useApplicantDetail(applicantId);

  if (isLoading) {
    return (
      <div className="p-6 space-y-5">
        {[1, 2, 3].map((n) => (
          <div key={n} className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-gray-200 animate-pulse shrink-0" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-4 w-56 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-32 bg-gray-100 rounded animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return <div className="p-6 text-[13px] text-red-500">Failed to load timeline.</div>;
  }

  const { application, timeline, hasMoreActivities } = data;

  const items: DisplayItem[] = [];

  if (application.appliedAt) {
    items.push({
      id: 'applied',
      type: 'applied',
      date: application.appliedAt,
      title: `Applied for ${application.jobTitle}`,
      desc: application.source ? `via ${application.source.toLowerCase().replace('_', ' ')}` : undefined,
    });
  }

  for (const entry of timeline) {
    items.push({
      id: entry.id,
      type: entry.kind,
      date: entry.occurredAt,
      title: entry.description,
      desc: entry.notes ?? undefined,
    });
  }

  items.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  if (items.length === 0) {
    return (
      <div className="p-6 text-[13px] text-gray-400 text-center py-12">No timeline events yet.</div>
    );
  }

  return (
    <div className="p-6">
      <div className="relative">
        <div className="absolute left-5 top-0 bottom-0 w-px" style={{ background: '#E5E7EB' }} />
        <div className="space-y-5">
          {items.map((item, i) => {
            const cfg = EVENT_CONFIGS[item.type];
            const Icon = cfg.Icon;
            return (
              <div
                key={item.id}
                className="flex items-start gap-4 relative"
                style={{ animation: `pipelineFadeUp 0.3s ease both`, animationDelay: `${i * 30}ms` }}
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
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {hasMoreActivities && (
        <p className="text-[11px] text-gray-400 text-center pt-4">
          Showing the 50 most recent activities.
        </p>
      )}
    </div>
  );
}

// Re-export the contracts type so consumers can use it without a direct contracts import
export type { ApiTimelineItem as TimelineItem };
