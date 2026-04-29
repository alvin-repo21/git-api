'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const SOURCES = [
  { name: 'LinkedIn', color: '#6366f1', trend: [0, 1, 0, 0] },
  { name: 'Indeed',   color: '#F59E0B', trend: [0, 0, 1, 0] },
  { name: 'Direct',   color: '#374151', trend: [0, 1, 0, 0] },
  { name: 'Reed',     color: '#EF4444', trend: [0, 0, 0, 0] },
  { name: 'Referral', color: '#10B981', trend: [0, 0, 2, 2] },
];

const DATA = ['Week 1', 'Week 2', 'Week 3', 'Week 4'].map((week, i) => {
  const row: Record<string, string | number> = { week };
  SOURCES.forEach((s) => { row[s.name] = s.trend[i] ?? 0; });
  return row;
});

const TT = { fontFamily: 'Inter,sans-serif', fontSize: 12, borderRadius: 10, border: '1px solid #e5e7eb', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' };

export function SourceTrend() {
  return (
    <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb', padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: '#FFFBEB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>
            </svg>
          </div>
          <span style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>Source Trend</span>
        </div>
        <span style={{ fontSize: 12, color: '#9CA3AF' }}>Weekly breakdown</span>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={DATA} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
          <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 4]} ticks={[0, 1, 2, 3, 4]} tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TT} />
          {SOURCES.map((s) => (
            <Line key={s.name} type="monotone" dataKey={s.name} stroke={s.color} strokeWidth={2} dot={{ r: 4, fill: s.color, strokeWidth: 0 }} activeDot={{ r: 5 }} />
          ))}
        </LineChart>
      </ResponsiveContainer>

      <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 12, flexWrap: 'wrap' }}>
        {SOURCES.map((s) => (
          <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 20, height: 2, borderRadius: 9999, background: s.color }} />
            <span style={{ fontSize: 12, color: '#6B7280' }}>{s.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
