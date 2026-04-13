import { Button } from '@payezy/ui';
import { CalendarPlus } from 'lucide-react';

export default function InterviewDetailHeader() {
  return (
    <div className="flex items-center justify-between mb-5">
      <div>
        <h1 className="text-[22px] font-bold text-gray-900">Interviews</h1>
        <p className="text-[14px] text-gray-500 mt-0.5 font-medium">
          Schedule and track all interviews
        </p>
      </div>
      <Button
        className="flex items-center gap-2 px-5 py-2.5 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90"
        style={{ background: 'linear-gradient(135deg,#1D4ED8,#2563EB)' }}
      >
        <CalendarPlus size={15} />
        Schedule Interview
      </Button>
    </div>
  );
}
