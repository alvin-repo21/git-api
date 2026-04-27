'use client';
import { Briefcase, Users, Clock, TrendingUp, TrendingDown } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import type { DashboardHomeResponse } from '@payezy/contracts';

type KPIs = DashboardHomeResponse['kpis'];

function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const chartData = data.map((v, i) => ({ v, i }));
  const gradId = `cg-${color.replace('#', '')}`;
  return (
    <ResponsiveContainer width="100%" height={32}>
      <AreaChart data={chartData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2} fill={`url(#${gradId})`} dot={false} activeDot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function TrendBadge({ label, good, up }: { label: string; good: boolean; up: boolean }) {
  const color = good ? '#15803D' : '#BE123C';
  const bg = good ? '#F0FDF4' : '#FEF2F2';
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: bg, color }}>
      <Icon size={9} />
      {label}
    </div>
  );
}

export default function CompactKPIRow({ kpis, loading }: { kpis: KPIs | null; loading: boolean }) {
  if (loading || !kpis) {
    return (
      <div className="grid grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-2xl h-25 animate-pulse" style={{ background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(0,0,0,0.04)' }} />
        ))}
      </div>
    );
  }

  const jobDelta = kpis.active_jobs.delta_this_month;
  const appNew = kpis.total_applicants.new_this_week;
  const hireDelta = kpis.avg_time_to_hire_days.delta_vs_last_month;

  const cards = [
    {
      icon: <Briefcase size={16} style={{ color: '#1D4ED8' }} />,
      iconBg: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)',
      accentGradient: 'linear-gradient(90deg, #1D4ED8, #60A5FA)',
      value: kpis.active_jobs.value,
      label: 'Active Jobs',
      trend: `${jobDelta >= 0 ? '+' : ''}${jobDelta} this month`,
      trendGood: jobDelta >= 0,
      trendUp: jobDelta >= 0,
      sparkData: kpis.active_jobs.sparkline,
      sparkColor: '#1D4ED8',
    },
    {
      icon: <Users size={16} style={{ color: '#0EA5E9' }} />,
      iconBg: 'linear-gradient(135deg, #F0F9FF, #E0F2FE)',
      accentGradient: 'linear-gradient(90deg, #0EA5E9, #38BDF8)',
      value: kpis.total_applicants.value,
      label: 'Total Applicants',
      trend: `+${appNew} this week`,
      trendGood: true,
      trendUp: true,
      sparkData: kpis.total_applicants.sparkline,
      sparkColor: '#0EA5E9',
    },
    {
      icon: <Clock size={16} style={{ color: '#D97706' }} />,
      iconBg: 'linear-gradient(135deg, #FFFBEB, #FEF3C7)',
      accentGradient: 'linear-gradient(90deg, #F59E0B, #FCD34D)',
      value: kpis.avg_time_to_hire_days.value,
      suffix: 'd',
      label: 'Avg. Time to Hire',
      trend: `${hireDelta > 0 ? '+' : ''}${hireDelta}d vs last month`,
      trendGood: hireDelta <= 0,
      trendUp: hireDelta > 0,
      sparkData: kpis.avg_time_to_hire_days.sparkline,
      sparkColor: '#F59E0B',
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-4">
      {cards.map((card, i) => (
        <div
          key={i}
          className="rounded-2xl overflow-hidden relative"
          style={{
            background: 'rgba(255,255,255,0.9)',
            border: '1px solid rgba(0,0,0,0.04)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            animation: `fadeInScale 0.35s cubic-bezier(0.16,1,0.3,1) ${i * 60}ms both`,
          }}
        >
          <div className="h-0.5 w-full" style={{ background: card.accentGradient }} />
          <div className="px-4 pt-3 pb-1 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: card.iconBg }}>
                {card.icon}
              </div>
              <div>
                <div className="text-[22px] font-black text-gray-900 leading-none" style={{ letterSpacing: '-1px' }}>
                  {card.value}{card.suffix ?? ''}
                </div>
                <div className="text-[11px] font-semibold text-gray-500 mt-0.5">{card.label}</div>
              </div>
            </div>
            <TrendBadge label={card.trend} good={card.trendGood} up={card.trendUp} />
          </div>
          <div className="px-0 pb-0">
            <MiniSparkline data={card.sparkData} color={card.sparkColor} />
          </div>
        </div>
      ))}
    </div>
  );
}
