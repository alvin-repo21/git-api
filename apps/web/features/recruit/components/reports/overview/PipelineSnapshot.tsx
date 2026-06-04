'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeftRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Cell, ResponsiveContainer, Tooltip } from 'recharts';

import { useReportsOverview } from '@/features/recruit/hooks/useReportsOverview';

// PE-310 universal 12-stage pipeline.
const STAGE_COLOR: Record<string, string> = {
  APPLIED:            '#6366F1',
  SCREENING:          '#6366F1',
  SENT_TO_CLIENT:     '#A78BFA',
  INTERVIEW:          '#0EA5E9',
  REFERENCE_CHECK:    '#F59E0B',
  TRAINING:           '#F59E0B',
  DBS:                '#F59E0B',
  STAGE_2_COMPLIANCE: '#F59E0B',
  CLIENT_INTERVIEW:   '#0EA5E9',
  OFFER:              '#22C55E',
  HIRED:              '#22C55E',
  REJECTED:           '#EF4444',
  WITHDRAWN:          '#64748B',
};

const STAGE_LABEL: Record<string, string> = {
  APPLIED: 'applied',
  SCREENING: 'screening',
  SENT_TO_CLIENT: 'sent to client',
  INTERVIEW: 'interview',
  REFERENCE_CHECK: 'reference check',
  TRAINING: 'training',
  DBS: 'DBS',
  STAGE_2_COMPLIANCE: 'stage 2 compliance',
  CLIENT_INTERVIEW: 'client interview',
  OFFER: 'offer',
  HIRED: 'hired',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn',
};

export function PipelineSnapshot() {
  const router = useRouter();
  const { data, isLoading, isError } = useReportsOverview();

  type SnapshotRow = { stage: string; count: number; color: string };
  const stages: SnapshotRow[] = (data?.pipeline_snapshot ?? []).map(
    (s: { stage: string; count: number }) => ({
      stage: STAGE_LABEL[s.stage] ?? s.stage.toLowerCase(),
      count: s.count,
      color: STAGE_COLOR[s.stage] ?? '#9CA3AF',
    }),
  );

  const total = data?.totals?.pipeline ?? 0;

  return (
    <div className="bg-white rounded-2xl border border-[#e5e7eb] p-5 flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <ArrowLeftRight size={16} style={{ color: '#6366f1' }} />
        <span className="text-[14px] font-bold text-gray-900">Pipeline Snapshot</span>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-2 flex-1">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse bg-gray-100 rounded" style={{ height: 24 }} />
          ))}
        </div>
      ) : isError ? (
        <div
          className="flex items-center justify-center flex-1 text-[13px] text-gray-400"
          style={{ height: 272 }}
        >
          Failed to load data
        </div>
      ) : (
        <div onMouseDown={(e) => e.preventDefault()}>
        <ResponsiveContainer width="100%" height={272}>
          <BarChart
            layout="vertical"
            data={stages}
            margin={{ top: 0, right: 32, bottom: 0, left: 0 }}
            barSize={14}
          >
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="stage"
              width={110}
              tick={{ fontSize: 12, fill: '#6B7280' }}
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
              formatter={(v: number) => [v, 'Candidates']}
              cursor={{ fill: 'rgba(0,0,0,0.03)' }}
            />
            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
              {stages.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        </div>
      )}

      <div className="flex items-center justify-between mt-2 pt-3 border-t border-[#f3f4f6]">
        <span className="text-[13px] text-blue-600 font-medium">Total: {total} Applicants</span>
        <button onClick={() => router.push('/recruit/applicants')} className="text-[13px] text-blue-500 font-medium hover:text-blue-700 transition-colors bg-transparent border-0 outline-none cursor-pointer">
          View more →
        </button>
      </div>
    </div>
  );
}
