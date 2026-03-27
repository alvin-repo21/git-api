'use client';

import { Activity } from 'lucide-react';
import { relativeTime } from '../applicants/jobUtils';

const DUMMY_ACTIVITIES = [
  {
    id: '1',
    description: 'Job posting published',
    action: 'publish',
    created_at: '2025-02-10T09:00:00Z',
  },
  {
    id: '2',
    description: 'Alice Johnson applied',
    action: 'apply',
    created_at: '2025-02-11T10:30:00Z',
  },
  {
    id: '3',
    description: 'Bob Smith moved to Screening',
    action: 'stage_change',
    created_at: '2025-02-12T14:00:00Z',
  },
  {
    id: '4',
    description: 'Carol White scheduled for Panel Interview',
    action: 'interview_scheduled',
    created_at: '2025-02-14T09:15:00Z',
  },
  {
    id: '5',
    description: 'Job posting paused',
    action: 'pause',
    created_at: '2025-02-15T16:00:00Z',
  },
  {
    id: '6',
    description: 'David Brown moved to Offer',
    action: 'stage_change',
    created_at: '2025-02-18T11:00:00Z',
  },
  {
    id: '7',
    description: 'Grace Kim marked as Hired',
    action: 'hired',
    created_at: '2025-02-22T13:30:00Z',
  },
];

interface Props {
  jobId: string;
}

export default function JobActivity({ jobId: _jobId }: Props) {
  const activities = DUMMY_ACTIVITIES;

  if (activities.length === 0)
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

  return (
    <div className="p-6">
      <div className="relative">
        <div className="absolute left-5 top-0 bottom-0 w-px" style={{ background: '#F1F5F9' }} />
        <div className="space-y-4">
          {activities.map((a) => (
            <div key={a.id} className="flex items-start gap-4 relative">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10"
                style={{ background: '#EFF6FF', border: '2px solid #BFDBFE' }}
              >
                <Activity size={12} style={{ color: '#1D4ED8' }} />
              </div>
              <div className="flex-1 pt-2 min-w-0">
                <div className="text-[13px] font-semibold text-gray-700">
                  {a.description || a.action}
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">{relativeTime(a.created_at)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
