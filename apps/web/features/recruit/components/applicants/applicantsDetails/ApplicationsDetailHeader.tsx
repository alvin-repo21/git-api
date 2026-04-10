'use client';

import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import CandidateActionToolbar from './ApplicationsActionToolbar';
import ApplicationsProfileHeader from './ApplicationsProfileHeader';
import EmailComposePanel from './EmailComposePanel';
import ScheduleEventPanel from './ScheduleEventPanel';

interface Props {
  candidateId: string;
}

const MOCK_APPLICANT = {
  id: 'mock-1',
  first_name: 'Sarah',
  last_name: 'Johnson',
  current_title: 'HR Manager',
  email: 'sarah.johnson@example.com',
  phone: '+44 7700 900123',
  location_city: 'London',
  location_country: 'UK',
  pipeline_stage: 'interview',
  source: 'linkedin',
  rating: 4,
  education: 'BA Design, Central Saint Martins',
};

const MOCK_JOB = {
  id: 'mock-job-1',
  title: 'HR Manager',
};

const MOCK_TAGS = ['Design Systems', 'Figma'];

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

function ApplicantsDetailHeaderContent() {
  const router = useRouter();
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const fullName = `${MOCK_APPLICANT.first_name} ${MOCK_APPLICANT.last_name}`;
  const bannerGradient = getBannerGradient(fullName);

  return (
    <>
      <EmailComposePanel
        open={emailOpen}
        onClose={() => setEmailOpen(false)}
        applicant={MOCK_APPLICANT}
        job={MOCK_JOB}
      />
      <ScheduleEventPanel
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        applicant={MOCK_APPLICANT}
        onEventAdded={() => {}}
      />
      <div className="max-w-360 mb-2 -mt-2">
        <button
          onClick={() => router.push('/recruit/applicants')}
          className="flex items-center gap-1.5 text-[13px] font-semibold text-gray-400 hover:text-gray-700 transition-colors"
        >
          <ArrowLeft size={14} /> Back to candidates
        </button>
      </div>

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
              applicant={MOCK_APPLICANT}
              job={MOCK_JOB}
              tags={MOCK_TAGS}
              onTagsChange={() => {}}
            />
          </div>
          <div className="shrink-0 pt-8">
            <CandidateActionToolbar
              applicant={MOCK_APPLICANT}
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

export function ApplicationsDetailHeader({ candidateId: _candidateId }: Props) {
  return <ApplicantsDetailHeaderContent />;
}
