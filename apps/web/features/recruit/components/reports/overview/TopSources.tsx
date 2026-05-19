'use client';

import { TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

import { useReportsOverview } from '@/features/recruit/hooks/useReportsOverview';

const SOURCE_COLOR: Record<string, string> = {
  LINKEDIN:   '#6366f1',
  INDEED:     '#F59E0B',
  DIRECT:     '#3B82F6',
  REED:       '#EF4444',
  REFERRAL:   '#10B981',
  CV_LIBRARY: '#9CA3AF',
  AGENCY:     '#9CA3AF',
  OTHER:      '#D1D5DB',
};

const SOURCE_LABEL: Record<string, string> = {
  LINKEDIN:   'LinkedIn',
  INDEED:     'Indeed',
  DIRECT:     'Direct',
  REED:       'Reed',
  REFERRAL:   'Referral',
  CV_LIBRARY: 'CV-Library',
  AGENCY:     'Agency',
  OTHER:      'Other',
};

export function TopSources() {
  const { data, isLoading, isError } = useReportsOverview();

  type SourceRow = { name: string; count: number; pct: number; color: string };
  const sources: SourceRow[] = (data?.top_sources ?? []).map(
    (s: { source: string; count: number; pct: number }): SourceRow => ({
      name: SOURCE_LABEL[s.source] ?? s.source,
      count: s.count,
      pct: s.pct,
      color: SOURCE_COLOR[s.source] ?? '#D1D5DB',
    }),
  );

  const total = sources.reduce((sum: number, s: SourceRow) => sum + s.count, 0);

  return (
    <div className="bg-white rounded-2xl border border-[#e5e7eb] p-5 flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp size={16} style={{ color: '#F59E0B' }} />
        <span className="text-[14px] font-bold text-gray-900">Top Sources</span>
      </div>

      {isLoading ? (
        <div className="animate-pulse bg-gray-100 rounded-lg flex-1" style={{ minHeight: 160 }} />
      ) : isError ? (
        <div className="flex items-center justify-center flex-1 text-[13px] text-gray-400" style={{ minHeight: 160 }}>
          Failed to load data
        </div>
      ) : (
        <div className="flex items-center gap-6 flex-1">
          <div className="relative shrink-0" style={{ width: 160, height: 160 }} onMouseDown={(e) => e.preventDefault()}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sources}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={2}
                  strokeWidth={0}
                >
                  {sources.map((s: SourceRow, i: number) => (
                    <Cell key={i} fill={s.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: 12,
                    borderRadius: 10,
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                  }}
                  formatter={(v: number, name: string) => [v, name]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[22px] font-bold text-gray-900 leading-none">{total}</span>
              <span className="text-[11px] text-gray-400 mt-0.5">total</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 flex-1 min-w-0">
            {sources.map((s: SourceRow) => (
              <div key={s.name} className="flex items-center gap-2 min-w-0">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: s.color }} />
                <span className="text-[13px] text-gray-700 flex-1 truncate">{s.name}</span>
                <span className="text-[13px] font-bold text-gray-900 shrink-0">{s.count}</span>
                <span className="text-[12px] text-gray-400 shrink-0 w-9 text-right">({s.pct}%)</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
