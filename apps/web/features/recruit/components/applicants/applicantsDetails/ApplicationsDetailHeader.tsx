'use client';

import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useApplicantDetail } from '../../../hooks/useApplicantDetail';
import CandidateActionToolbar from './ApplicationsActionToolbar';
import ApplicationsProfileHeader from './ApplicationsProfileHeader';
import EmailComposePanel from './EmailComposePanel';
import ScheduleEventPanel from './ScheduleEventPanel';

interface Props {
  candidateId: string;
}

const MOCK_STAGES = [
  { id: '1', name: 'New' },
  { id: '2', name: 'Screening' },
  { id: '3', name: 'Interview' },
  { id: '4', name: 'Assessment' },
  { id: '5', name: 'Offer' },
  { id: '6', name: 'Hired' },
];

const GRADIENT_PAIRS = [
  ['#1D4ED8', '#3B82F6'],
  ['#0F766E', '#14B8A6'],
  ['#B45309', '#F59E0B'],
  ['#7C3AED', '#A78BFA'],
  ['#BE185D', '#F472B6'],
  ['#166534', '#22C55E'],
];

function getBannerGradient(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  const [c1, c2] = GRADIENT_PAIRS[Math.abs(hash) % GRADIENT_PAIRS.length]!;
  return `linear-gradient(135deg, ${c1}dd, ${c2}99)`;
}

export function ApplicationsDetailHeader({ candidateId }: Props) {
  const router = useRouter();
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);

  const { data, isLoading, isError } = useApplicantDetail(candidateId);

  const applicant = data
    ? {
        id: data.candidate.id,
        first_name: data.candidate.firstName,
        last_name: data.candidate.lastName,
        current_title: data.candidate.currentTitle ?? null,
        email: data.candidate.email,
        phone: data.candidate.phone ?? null,
        location_city: data.candidate.location ?? null,
        location_country: null as string | null,
        pipeline_stage: data.application.status.toLowerCase(),
        source: data.candidate.source,
        rating: null as number | null,
        education: data.candidate.education ?? null,
      }
    : null;

  const job = data
    ? { id: data.application.jobPostingId, title: data.application.jobTitle }
    : null;

  const tags = data?.candidate.tags?.map((t: { name: string }) => t.name) ?? [];

  const fullName = applicant ? `${applicant.first_name} ${applicant.last_name}` : '';
  const bannerGradient = getBannerGradient(fullName);

  const backButton = (
    <div className="max-w-360 mb-2 -mt-2">
      <button
        onClick={() => router.push('/recruit/applicants')}
        className="flex items-center gap-1.5 text-[13px] font-semibold text-gray-400 hover:text-gray-700 transition-colors"
      >
        <ArrowLeft size={14} /> Back to candidates
      </button>
    </div>
  );

  if (isLoading) {
    return (
      <>
        {backButton}
        <div className="relative h-20 w-full animate-pulse" style={{ background: '#E5E7EB' }} />
        <div className="max-w-360">
          <div className="flex items-start gap-4 -mt-6 mb-4 px-8 py-6 bg-white">
            <div className="w-20 h-20 rounded-2xl bg-gray-200 animate-pulse shrink-0" />
            <div className="flex-1 space-y-3 pt-6">
              <div className="h-6 w-52 bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-36 bg-gray-100 rounded animate-pulse" />
              <div className="h-4 w-64 bg-gray-100 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </>
    );
  }

  if (isError || !applicant) {
    return (
      <>
        {backButton}
        <div className="px-8 py-6 text-[13px] text-red-500">Failed to load applicant data.</div>
      </>
    );
  }

  return (
    <>
      <EmailComposePanel
        open={emailOpen}
        onClose={() => setEmailOpen(false)}
        applicant={applicant}
        job={job}
      />
      <ScheduleEventPanel
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        applicant={applicant}
        onEventAdded={() => {}}
      />

      {backButton}

      <div className="relative h-20 w-full" style={{ background: bannerGradient }}>
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <div className="max-w-360">
        <div className="flex items-start gap-4 -mt-6 mb-4">
          <div className="flex-1 min-w-0">
            <ApplicationsProfileHeader
              applicant={applicant}
              job={job}
              tags={tags}
              onTagsChange={() => {}}
            />
          </div>
          <div className="shrink-0 pt-8">
            <CandidateActionToolbar
              applicant={applicant}
              stages={MOCK_STAGES}
              onAction={() => {}}
              onMoveStage={() => {}}
              onDisqualify={() => {}}
              onEmail={() => setEmailOpen(true)}
              onSchedule={() => setScheduleOpen(true)}
              onComment={() => {}}
              onStar={() => {}}
            />
          </div>
        </div>
      </div>
    </>
  );
}
