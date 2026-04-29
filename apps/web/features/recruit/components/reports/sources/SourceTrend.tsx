'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useReportsSources } from '../../../hooks/useReportsSources';

const SOURCE_COLOR: Record<string, string> = {
  LINKEDIN: '#6366f1', INDEED: '#F59E0B', DIRECT: '#3B82F6',
  REED: '#EF4444', REFERRAL: '#10B981', CV_LIBRARY: '#8B5CF6',
  AGENCY: '#9CA3AF', OTHER: '#D1D5DB',
};

const SOURCE_LABEL: Record<string, string> = {
  LINKEDIN: 'LinkedIn', INDEED: 'Indeed', DIRECT: 'Direct',
  REED: 'Reed', REFERRAL: 'Referral', CV_LIBRARY: 'CV-Library',
  AGENCY: 'Agency', OTHER: 'Other',
};

const TT = {
  fontFamily: 'Inter,sans-serif',
  fontSize: 12,
  borderRadius: 10,
  border: '1px solid #e5e7eb',
  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
};

export function SourceTrend() {
  const { data, isLoading, isError } = useReportsSources();

  return (
    <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb', padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: '#FFFBEB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" />
            </svg>
          </div>
          <span style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>Source Trend</span>
        </div>
        <span style={{ fontSize: 12, color: '#9CA3AF' }}>Weekly breakdown</span>
      </div>

      {isLoading && (
        <div
          className="animate-pulse"
          style={{ height: 200, borderRadius: 10, background: '#F3F4F6' }}
        />
      )}

      {isError && (
        <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: 13, color: '#EF4444' }}>Failed to load trend data.</span>
        </div>
      )}

      {data && (() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const trend = (data as any).trend as { labels: string[]; series: { source: string; data: number[] }[] } | undefined;
        if (!trend) return null;

        const chartData = trend.labels.map((label, i) => {
          const point: Record<string, string | number> = { label };
          trend.series.forEach((s) => { point[s.source] = s.data[i] ?? 0; });
          return point;
        });

        return (
          <>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT} />
                {trend.series.map((s) => (
                  <Line
                    key={s.source}
                    type="monotone"
                    dataKey={s.source}
                    name={SOURCE_LABEL[s.source] ?? s.source}
                    stroke={SOURCE_COLOR[s.source] ?? '#9CA3AF'}
                    strokeWidth={2}
                    dot={{ r: 4, fill: SOURCE_COLOR[s.source] ?? '#9CA3AF', strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>

            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 12, flexWrap: 'wrap' }}>
              {trend.series.map((s) => (
                <div key={s.source} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 20, height: 2, borderRadius: 9999, background: SOURCE_COLOR[s.source] ?? '#9CA3AF' }} />
                  <span style={{ fontSize: 12, color: '#6B7280' }}>{SOURCE_LABEL[s.source] ?? s.source}</span>
                </div>
              ))}
            </div>
          </>
        );
      })()}
    </div>
  );
}
