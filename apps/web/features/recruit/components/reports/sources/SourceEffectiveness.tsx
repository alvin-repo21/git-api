'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

import { useReportsSources } from '@/features/recruit/hooks/useReportsSources';

const SOURCE_LABEL: Record<string, string> = {
  LINKEDIN: 'LinkedIn', INDEED: 'Indeed', DIRECT: 'Direct',
  REED: 'Reed', REFERRAL: 'Referral', CV_LIBRARY: 'CV-Library',
  AGENCY: 'Agency', OTHER: 'Other',
};

const LEGEND = [
  { label: 'Applications', color: '#1D4ED8' },
  { label: 'Interviews',   color: '#06B6D4' },
  { label: 'Hires',        color: '#10B981' },
];

const TT = { fontFamily: 'Inter,sans-serif', fontSize: 12, borderRadius: 10, border: '1px solid #e5e7eb', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' };

export function SourceEffectiveness() {
  const { data, isLoading, isError } = useReportsSources();

  const chartData = (data?.sources ?? []).map((s) => ({
    name: SOURCE_LABEL[s.source] ?? s.source,
    count: s.applications,
    interviews: s.interviews,
    hires: s.hires,
  }));

  return (
    <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb', padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1D4ED8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
            </svg>
          </div>
          <span style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>Source Effectiveness</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {LEGEND.map((l) => (
            <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: l.color }} />
              <span style={{ fontSize: 12, color: '#6B7280' }}>{l.label}</span>
            </div>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="animate-pulse bg-gray-100 rounded-lg" style={{ height: 260 }} />
      ) : isError ? (
        <div style={{ height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: '#9CA3AF' }}>
          Failed to load data
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart layout="vertical" data={chartData} barSize={6} barGap={2} barCategoryGap={20} margin={{ top: 0, right: 16, bottom: 0, left: 0 }}>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TT} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
            <Bar dataKey="count"      name="Applications" fill="#1D4ED8" radius={[0, 3, 3, 0]} />
            <Bar dataKey="interviews" name="Interviews"   fill="#06B6D4" radius={[0, 3, 3, 0]} />
            <Bar dataKey="hires"      name="Hires"        fill="#10B981" radius={[0, 3, 3, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
