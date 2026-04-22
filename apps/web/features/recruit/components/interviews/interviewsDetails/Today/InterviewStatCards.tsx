'use client';

import { CalendarCheck, CalendarDays, ClipboardList, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '@payezy/ui';
import { useInterviewOverview } from '../../../../hooks/useInterviewOverview';
import { useInterviewSchedule } from '../../../../hooks/useInterviewSchedule';
import { useInterviewActions } from '../../../../hooks/useInterviewActions';

export function InterviewStatCards() {
  const { data: overview, isLoading: loadingOverview } = useInterviewOverview();
  const { data: schedule, isLoading: loadingSchedule } = useInterviewSchedule();
  const { data: actions, isLoading: loadingActions } = useInterviewActions();

  const thisWeek = loadingSchedule
    ? '—'
    : String((schedule?.today.length ?? 0) + (schedule?.upcoming.length ?? 0));

  const STAT_CARDS = [
    {
      icon: CalendarCheck,
      value: loadingOverview ? '—' : String(overview?.interviewsToday ?? 0),
      label: 'Today',
      iconBg: '#EEF2FF',
      iconColor: '#6366F1',
    },
    {
      icon: CalendarDays,
      value: thisWeek,
      label: 'This Week',
      iconBg: '#EFF6FF',
      iconColor: '#3B82F6',
    },
    {
      icon: ClipboardList,
      value: loadingActions ? '—' : String(actions?.pendingFeedback.length ?? 0),
      label: 'Pending Feedback',
      iconBg: '#FEF2F2',
      iconColor: '#EF4444',
    },
    {
      icon: CheckCircle2,
      value: loadingOverview ? '—' : `${((overview as Record<string, unknown> | undefined)?.['completionRate'] as number | undefined) ?? 0}%`,
      label: 'Completion Rate',
      iconBg: '#F0FDF4',
      iconColor: '#22C55E',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {STAT_CARDS.map((card, i) => {
        const Icon = card.icon;
        return (
          <Card
            key={card.label}
            className="py-0 gap-0 border-0"
            style={{
              animation: 'pipelineFadeUp 0.4s ease both',
              animationDelay: `${i * 60}ms`,
            }}
          >
            <CardContent className="flex items-center gap-3 p-4">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                style={{ background: card.iconBg }}
              >
                <Icon size={18} style={{ color: card.iconColor }} />
              </div>
              <div>
                <div className="text-[22px] font-black text-gray-900 leading-none">
                  {card.value}
                </div>
                <div className="text-[12px] text-gray-500 mt-0.5">{card.label}</div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
