'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@payezy/ui';
import { Plus } from 'lucide-react';

interface JobsHeaderProps {
  totalPositions: number;
  activeCount: number;
}

export default function JobsHeader({ totalPositions, activeCount }: JobsHeaderProps) {
  const router = useRouter();

  return (
    <div className="flex items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-[24px] font-black text-gray-900 leading-tight">Jobs</h1>
        <p className="text-[13px] text-gray-400 mt-0.5">
          {totalPositions} positions · {activeCount} active
        </p>
      </div>
      <Button
        className="rounded-full"
        variant="primary"
        onClick={() => router.push('/recruit/jobs/new')}
      >
        <Plus size={14} /> Post New Job
      </Button>
    </div>
  );
}
