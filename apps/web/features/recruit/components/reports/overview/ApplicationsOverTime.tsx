'use client';

import { TrendingUp } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

import { useReportsOverview } from '@/features/recruit/hooks/useReportsOverview';

export function ApplicationsOverTime() {
  const { data, isLoading, isError } = useReportsOverview();

  const chartData: Array<{ date: string; count: number }> = data?.applications_over_time ?? [];

  const tickSet = new Set<string>();
  if (chartData.length > 0) {
    tickSet.add(chartData[0]!.date);
    tickSet.add(chartData[chartData.length - 1]!.date);
    for (let i = 7; i < chartData.length - 1; i += 7) {
      tickSet.add(chartData[i]!.date);
    }
  }

  const maxCount = Math.max(...chartData.map((d) => d.count), 4);

  return (
    <div
      className="bg-white rounded-2xl border border-[#e5e7eb] p-5"
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: '#EFF6FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <TrendingUp size={15} style={{ color: '#1D4ED8' }} />
          </div>
          <span className="text-[14px] font-bold text-gray-900">Applications Over Time</span>
        </div>
        <span className="text-[12px] text-gray-400">Last 30 days</span>
      </div>

      {isLoading ? (
        <div className="animate-pulse bg-gray-100 rounded-lg" style={{ height: 200 }} />
      ) : isError ? (
        <div
          className="flex items-center justify-center text-[13px] text-gray-400"
          style={{ height: 200 }}
        >
          Failed to load data
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: '#9CA3AF' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => (tickSet.has(v) ? v : '')}
              interval={0}
            />
            <YAxis
              domain={[0, maxCount]}
              tick={{ fontSize: 11, fill: '#9CA3AF' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 12,
                borderRadius: 10,
                border: '1px solid #e5e7eb',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              }}
              formatter={(v: number) => [v, 'Applications']}
            />
            <Line
              type="monotone"
              dataKey="count"
              stroke="#1D4ED8"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: '#1D4ED8' }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
