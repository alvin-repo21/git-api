'use client';

import { useParams } from 'next/navigation';
import { Activity } from 'lucide-react';
import { relativeTime } from '../applicants/jobUtils';
import { useJobActivity } from '../../../../hooks/useJobActivity';

export default function JobActivity() {
  const params = useParams();
  const jobId = (params['jobId'] ?? '') as string;
  const { data, isLoading, isError } = useJobActivity(jobId);
  const activities = data?.data ?? [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <span className="text-[13px] text-gray-400">Loading activity…</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center py-20">
        <span className="text-[13px] text-red-400">Failed to load activity. Please refresh.</span>
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3"
          style={{ background: '#F3F4F6' }}
        >
          <Activity size={24} className="text-gray-300" />
        </div>
        <div className="text-[14px] font-bold text-gray-500">No activity yet</div>
        <div className="text-[12px] text-gray-400 mt-1">Actions on this job will appear here</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="relative">
        <div className="absolute left-5 top-0 bottom-0 w-px" style={{ background: '#EFF6FF' }} />
        <div className="space-y-5">
          {activities.map((a) => (
            <div key={a.id} className="flex items-center gap-4 relative">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10"
                style={{ background: '#EFF6FF', border: '1.5px solid #BFDBFE' }}
              >
                <Activity size={16} style={{ color: '#3B82F6' }} />
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-gray-800">{a.description}</div>
                <div className="text-[11px] text-gray-400 mt-0.5">{relativeTime(a.createdAt)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
