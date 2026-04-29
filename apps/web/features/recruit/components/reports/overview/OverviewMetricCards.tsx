'use client';

import { Briefcase, Users, CalendarDays, Send, CheckCircle2, Clock } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

import { useReportsOverview } from '@/features/recruit/hooks/useReportsOverview';

interface CardDef {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value: string;
  sub: string;
  accentColor?: string;
  accentGradient?: string;
  sparkline?: number[];
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const gradId = `sg-${color.replace('#', '')}`;
  const chartData = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width="100%" height={32}>
      <AreaChart data={chartData} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={2}
          fill={`url(#${gradId})`}
          dot={false}
          activeDot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function OverviewMetricCards() {
  const { data, isLoading, isError } = useReportsOverview();

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="animate-pulse bg-gray-100 rounded-2xl" style={{ height: 140 }} />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="grid grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#e5e7eb]" style={{ height: 140 }} />
        ))}
      </div>
    );
  }

  const { kpis } = data;

  const CARDS: CardDef[] = [
    {
      icon: <Briefcase size={18} style={{ color: '#3B82F6' }} />,
      iconBg: '#EFF6FF',
      label: 'ACTIVE JOBS',
      value: String(kpis.active_jobs.value ?? 0),
      sub: kpis.active_jobs.sub,
      accentColor: '#3B82F6',
    },
    {
      icon: <Users size={18} style={{ color: '#06B6D4' }} />,
      iconBg: '#ECFEFF',
      label: 'TOTAL APPLICANTS',
      value: String(kpis.total_applicants.value ?? 0),
      sub: kpis.total_applicants.sub,
      accentColor: '#06B6D4',
    },
    {
      icon: <CalendarDays size={18} style={{ color: '#F59E0B' }} />,
      iconBg: '#FFFBEB',
      label: 'INTERVIEWS',
      value: String(kpis.interviews.value ?? 0),
      sub: kpis.interviews.sub,
      accentColor: '#F59E0B',
      ...(kpis.interviews.sparkline !== undefined && { sparkline: kpis.interviews.sparkline }),
    },
    {
      icon: <Send size={18} style={{ color: '#8B5CF6' }} />,
      iconBg: '#F5F3FF',
      label: 'OFFERS SENT',
      value: String(kpis.offers_sent.value ?? 0),
      sub: kpis.offers_sent.sub,
      accentGradient: 'linear-gradient(90deg, #8B5CF6, #EC4899)',
    },
    {
      icon: <CheckCircle2 size={18} style={{ color: '#10B981' }} />,
      iconBg: '#ECFDF5',
      label: 'OFFER RATE',
      value: `${kpis.offer_rate.value ?? 0}%`,
      sub: kpis.offer_rate.sub,
      accentColor: '#10B981',
    },
    {
      icon: <Clock size={18} style={{ color: '#10B981' }} />,
      iconBg: '#ECFDF5',
      label: 'TIME TO HIRE',
      value: `${kpis.time_to_hire_days.value ?? 0}d`,
      sub: kpis.time_to_hire_days.sub,
      accentColor: '#10B981',
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-4">
      {CARDS.map((card) => (
        <div
          key={card.label}
          className="bg-white rounded-2xl border border-[#e5e7eb] p-5 flex flex-col gap-3"
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              style={{ background: card.iconBg }}
            >
              {card.icon}
            </div>
            <span className="text-[11px] font-bold tracking-widest text-gray-400">
              {card.label}
            </span>
          </div>

          <div>
            <div className="text-[30px] font-bold text-gray-900 leading-none">{card.value}</div>
            <div className="text-[12px] text-gray-400 mt-1">{card.sub}</div>
          </div>

          <div className="mt-auto">
            {card.sparkline && card.sparkline.length > 0 && card.accentColor ? (
              <Sparkline data={card.sparkline} color={card.accentColor} />
            ) : card.accentGradient ? (
              <div className="h-0.5 rounded-full w-full" style={{ background: card.accentGradient }} />
            ) : (
              <div className="h-0.5 rounded-full w-full" style={{ background: card.accentColor }} />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
