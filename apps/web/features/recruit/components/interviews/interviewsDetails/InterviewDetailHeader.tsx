'use client';

import { useState } from 'react';
import { Button } from '@payezy/ui';
import { CalendarPlus } from 'lucide-react';
import ScheduleInterviewPanel from '../ScheduleInterviewPanel';
import { useAbility } from '../../../hooks/useAbility';

export default function InterviewDetailHeader() {
  const [scheduleOpen, setScheduleOpen] = useState(false);
  // PE-402: only show Schedule Interview when the role can create interviews.
  const canScheduleInterview = useAbility().can('create', 'Interview');

  return (
    <>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-[22px] font-bold text-gray-900">Interviews</h1>
          <p className="text-[14px] text-gray-500 mt-0.5 font-medium">
            Schedule and track all interviews
          </p>
        </div>
        {canScheduleInterview && (
          <Button
            variant="primary"
            onClick={() => setScheduleOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90"
          >
            <CalendarPlus size={15} />
            Schedule Interview
          </Button>
        )}
      </div>

      {canScheduleInterview && (
        <ScheduleInterviewPanel open={scheduleOpen} onClose={() => setScheduleOpen(false)} />
      )}
    </>
  );
}
