'use client';

import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { ApplicationStatusSchema, type ApplicationStatus } from '@payezy/contracts';

import { useApplicantDetail } from '../../../hooks/useApplicantDetail';
import CandidateActionToolbar from './ApplicationsActionToolbar';
import ApplicationsProfileHeader from './ApplicationsProfileHeader';
import EmailComposePanel from './EmailComposePanel';
import ScheduleInterviewPanel from '../../interviews/ScheduleInterviewPanel';
import DisqualifyModal from './DisqualifyModal';
import { useMoveStage } from '../../../hooks/useMoveStage';
import { useDisqualify } from '../../../hooks/useDisqualify';

interface Props {
  candidateId: string;
}

const STAGE_LABELS: Record<ApplicationStatus, string> = {
  APPLIED: 'Applied',
  SCREENING: 'Screening',
  ASSESSMENT: 'Assessment',
  PANEL_INTERVIEW: 'Panel Interview',
  STAKEHOLDER_REVIEW: 'Stakeholder Review',
  REFERENCE_CHECK: 'Reference Check',
  OFFER: 'Offer',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
};

const PIPELINE_STAGES = ApplicationStatusSchema.options.map((s) => ({
  id: s.toLowerCase(),
  name: STAGE_LABELS[s] ?? s,
}));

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
  const [pipelineStage, setPipelineStage] = useState('');
  const [disqualifyOpen, setDisqualifyOpen] = useState(false);
  const { mutate: moveStage, isPending } = useMoveStage();
  const { mutate: disqualify, isPending: isDisqualifying } = useDisqualify();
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
        pipeline_stage: pipelineStage || data.application.status.toLowerCase(),
        is_disqualified: (pipelineStage || data.application.status).toUpperCase() === 'REJECTED',
        source: data.candidate.source,
        rating: null as number | null,
        education: data.candidate.education ?? null,
      }
    : null;

  const job = data
    ? {
        id: data.application.jobPostingId,
        title: data.application.jobTitle ?? '',
        applicationId: data.application.id,
      }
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
      <ScheduleInterviewPanel
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        applicant={
          applicant && job
            ? {
                id: applicant.id,
                applicationId: job.applicationId,
                first_name: applicant.first_name,
                last_name: applicant.last_name,
              }
            : null
        }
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
        {applicant.is_disqualified && (
          <div className="absolute top-3 right-4">
            <span
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold text-white"
              style={{ background: '#DC2626' }}
            >
              Disqualified
            </span>
          </div>
        )}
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
              stages={PIPELINE_STAGES}
              onAction={() => {}}
              onMoveStage={(stage) =>
                moveStage(
                  {
                    candidateId: data!.candidate.id,
                    applicationId: data!.application.id,
                    stage,
                  },
                  { onSuccess: () => setPipelineStage(stage) },
                )
              }
              isPending={isPending}
              onDisqualify={() => setDisqualifyOpen(true)}
              onRestore={() =>
                moveStage(
                  {
                    candidateId: data!.candidate.id,
                    applicationId: data!.application.id,
                    stage: 'applied',
                  },
                  { onSuccess: () => setPipelineStage('applied') },
                )
              }
              onEmail={() => setEmailOpen(true)}
              onSchedule={() => setScheduleOpen(true)}
              onComment={() => {}}
              onStar={() => {}}
            />
          </div>
        </div>
      </div>
      <DisqualifyModal
        open={disqualifyOpen}
        onClose={() => setDisqualifyOpen(false)}
        isPending={isDisqualifying}
        onConfirm={({ reason, otherText, notes, sendEmail }) => {
          const combinedNotes = [reason === 'OTHER' ? otherText : '', notes]
            .filter(Boolean)
            .join('\n');
          disqualify(
            {
              candidateId: data!.candidate.id,
              payload: {
                applicationId: data!.application.id,
                reason,
                ...(combinedNotes ? { notes: combinedNotes } : {}),
                sendRejectionEmail: sendEmail,
              },
            },
            {
              onSuccess: () => {
                setPipelineStage('rejected');
                setDisqualifyOpen(false);
              },
            },
          );
        }}
      />
    </>
  );
}
