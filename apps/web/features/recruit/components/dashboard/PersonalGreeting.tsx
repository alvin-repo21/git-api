'use client';
import { Plus, UserPlus } from 'lucide-react';
import { Button } from '@payezy/ui';
import CompactKPIRow from './CompactKPIRow';
import HiringPipeline from './HiringPipeline';
import ActiveJobsTable from './ActiveJobsTable';
import TodaySchedule from './TodaySchedule';
import YourActions from './YourActions';
import RecentApplicants from './RecentApplicants';
import { useRouter } from 'next/navigation';
import { useDashboard } from '../../hooks/useDashboard';

function timeGreeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export function PersonalGreeting() {
  const router = useRouter();
  const { data, isLoading: loading, error } = useDashboard();

  return (
    <>
      {error && (
        <div className="mb-4 px-4 py-3 rounded-xl text-[13px] font-medium text-red-700 bg-red-50 border border-red-200">
          Failed to load dashboard data. Please refresh the page.
        </div>
      )}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-extrabold text-gray-900 leading-tight">
            {data ? `${timeGreeting()}, ${data.greeting.first_name}` : timeGreeting()}
          </h1>
          <p className="text-[14px] text-gray-500 mt-1">
            {data
              ? `You have ${data.greeting.attention_count} items that need your attention.`
              : 'Loading your dashboard…'}
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0 mt-1">
          <Button variant="black" size="job" onClick={() => router.push('/recruit/jobs')}>
            <Plus size={14} />
            Post Job
          </Button>
          <Button variant="white" size="job" onClick={() => router.push('/recruit/applicants')}>
            <UserPlus size={14} />
            Add Candidate
          </Button>
        </div>
      </div>
      <div className="mt-5">
        <CompactKPIRow kpis={data?.kpis ?? null} loading={loading} />
      </div>
      <div className="mt-6 grid gap-6" style={{ gridTemplateColumns: '1fr 400px' }}>
        <div className="space-y-6 min-w-0">
          <TodaySchedule todayInterviews={data?.todays_schedule ?? []} loading={loading} />
          <HiringPipeline pipeline={data?.pipeline ?? []} loading={loading} />
          <ActiveJobsTable jobs={data?.active_jobs ?? []} loading={loading} />
        </div>
        <div className="space-y-5 w-100 shrink-0">
          <YourActions actions={data?.your_actions ?? []} loading={loading} />
          <RecentApplicants
            applicants={data?.recent_applicants ?? []}
            loading={loading}
          />
        </div>
      </div>
    </>
  );
}
