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

const DUMMY_KPIS = { activeJobs: 8, totalApplicants: 47, avgTimeToHire: 18 };

const DUMMY_PENDING_ACTIONS = {
  missingFeedback: 2,
  pendingOfferApprovals: 1,
  expiringOffers: 1,
  unreviewedCVs: 5,
  unscheduledInterviews: 3,
  draftOffers: 1,
};

const DUMMY_APPLICANTS = [
  {
    id: 'a1',
    first_name: 'Sarah',
    last_name: 'Johnson',
    source: 'linkedin',
    pipeline_stage: 'SCREENING',
    applied_at: '2026-04-18T09:00:00Z',
    jobs: { title: 'Senior Frontend Engineer' },
  },
  {
    id: 'a2',
    first_name: 'Marcus',
    last_name: 'Thompson',
    source: 'indeed',
    pipeline_stage: 'PANEL_INTERVIEW',
    applied_at: '2026-04-17T14:00:00Z',
    jobs: { title: 'Product Manager' },
  },
  {
    id: 'a3',
    first_name: 'Priya',
    last_name: 'Patel',
    source: 'direct',
    pipeline_stage: 'OFFER',
    applied_at: '2026-04-15T11:00:00Z',
    jobs: { title: 'UX Designer' },
  },
  {
    id: 'a4',
    first_name: 'James',
    last_name: 'Williams',
    source: 'referral',
    pipeline_stage: 'APPLIED',
    applied_at: '2026-04-19T08:00:00Z',
    jobs: { title: 'DevOps Engineer' },
  },
  {
    id: 'a5',
    first_name: 'Emma',
    last_name: 'Clarke',
    source: 'reed',
    pipeline_stage: 'ASSESSMENT',
    applied_at: '2026-04-16T16:00:00Z',
    jobs: { title: 'Senior Frontend Engineer' },
  },
];


const DUMMY_STAGE_COUNTS = { new: 12, screening: 8, interview: 5, offer: 3, hired: 2 };

const DUMMY_JOBS = [
  {
    id: 'j1',
    title: 'Senior Frontend Engineer',
    department: 'Engineering',
    location: 'London',
    employment_type: 'FULL_TIME',
    status: 'OPEN',
    applicant_count: 14,
    new_count: 3,
    posted_at: '2026-04-01T10:00:00Z',
  },
  {
    id: 'j2',
    title: 'Product Manager',
    department: 'Operations',
    location: 'Manchester',
    employment_type: 'FULL_TIME',
    status: 'OPEN',
    applicant_count: 9,
    new_count: 1,
    posted_at: '2026-04-05T10:00:00Z',
  },
  {
    id: 'j4',
    title: 'DevOps Engineer',
    department: 'Engineering',
    location: 'Birmingham',
    employment_type: 'FULL_TIME',
    status: 'PAUSED',
    applicant_count: 4,
    new_count: 0,
    posted_at: '2026-03-28T10:00:00Z',
  },
];

export function PersonalGreeting() {
  const loading = false;
  const kpis = DUMMY_KPIS;
  const router = useRouter();

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-extrabold text-gray-900 leading-tight">
            Good afternoon, Alex
          </h1>
          <p className="text-[14px] text-gray-500 mt-1">
            You have 44 items that need your attention.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0 mt-1">
          <Button
            className=""
            variant="black"
            size="job"
            onClick={() => router.push('/recruit/jobs')}
          >
            <Plus size={14} />
            Post Job
          </Button>
          <Button
            className=""
            variant="white"
            size="job"
            onClick={() => router.push('/recruit/applicants')}
          >
            <UserPlus size={14} />
            Add Candidate
          </Button>
        </div>
      </div>
      <div className="mt-5">
        <CompactKPIRow kpis={kpis} loading={loading} />
      </div>
      <div className="mt-6 grid gap-6" style={{ gridTemplateColumns: '1fr 400px' }}>
        <div className="space-y-6 min-w-0">
          <TodaySchedule loading={loading} />
          <HiringPipeline stageCounts={DUMMY_STAGE_COUNTS} loading={loading} />
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          <ActiveJobsTable jobs={DUMMY_JOBS as any} loading={loading} />
        </div>

        <div className="space-y-5 w-100 shrink-0">
          <YourActions pendingActions={DUMMY_PENDING_ACTIONS} loading={loading} />
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          <RecentApplicants
            applicants={DUMMY_APPLICANTS as any}
            totalCount={DUMMY_APPLICANTS.length}
            loading={loading}
          />
        </div>
      </div>
    </>
  );
}
