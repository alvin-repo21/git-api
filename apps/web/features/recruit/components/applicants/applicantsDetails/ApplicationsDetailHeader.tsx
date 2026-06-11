'use client';

import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { useApplicantDetail } from '../../../hooks/useApplicantDetail';
import ApplicationsActionToolbar from './ApplicationsActionToolbar';
import type { ApplicantMenuAction } from './ApplicationsMoreMenu';
import ApplicationsProfileHeader from './ApplicationsProfileHeader';
import EmailComposePanel from './EmailComposePanel';
import ScheduleInterviewPanel from '../../interviews/ScheduleInterviewPanel';
import DisqualifyModal from './DisqualifyModal';
import RestoreModal from './RestoreModal';
import { useMoveStage } from '../../../hooks/useMoveStage';
import { useDisqualify } from '../../../hooks/useDisqualify';
import { useDeleteApplication } from '../../../hooks/useDeleteApplication';
import type { CandidateTag } from '../../../api/applicants';
import { useStarApplicant } from '../../../hooks/useStarApplicant';
import { ConfirmDialog } from '../../jobs/ConfirmDialog';
import PrintableProfile from './PrintableProfile';
import AddApplicantSheet from '../AddApplicantSheet';

interface Props {
  candidateId: string;
}

export function ApplicationsDetailHeader({ candidateId }: Props) {
  const router = useRouter();
  const [pipelineStage, setPipelineStage] = useState('');
  const [disqualifyOpen, setDisqualifyOpen] = useState(false);
  const { mutate: moveStage, isPending } = useMoveStage();
  const { mutate: disqualify, isPending: isDisqualifying } = useDisqualify();
  const { mutate: starApplicant } = useStarApplicant();
  const { mutate: deleteApplication, isPending: isDeleting } = useDeleteApplication();
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const { data, isLoading, isError } = useApplicantDetail(candidateId);
  const [localTags, setLocalTags] = useState<CandidateTag[] | null>(null);

  const applicant = data
    ? {
        id: data.candidate.id,
        applicationId: data.application.id,
        first_name: data.candidate.firstName,
        middle_name: data.candidate.middleName ?? null,
        last_name: data.candidate.lastName,
        current_title: data.candidate.currentTitle ?? null,
        email: data.candidate.email,
        phone: data.candidate.phone ?? null,
        address_line_1: data.candidate.addressLine1 ?? null,
        address_line_2: data.candidate.addressLine2 ?? null,
        town: data.candidate.town ?? null,
        county: data.candidate.county ?? null,
        postcode: data.candidate.postcode ?? null,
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

  const fetchedTags: CandidateTag[] = data?.candidate.tags ?? [];
  const tags = localTags ?? fetchedTags;
  const isStarred = data?.candidate.isStarred ?? false;

  const backButton = (
    <div className="max-w-360 mb-2 -mt-2">
      <button
        onClick={() => router.push('/recruit/applicants')}
        className="flex items-center gap-1.5 text-[13px] font-semibold text-gray-400 hover:text-gray-700 transition-colors"
      >
        <ArrowLeft size={14} /> Back to applicants
      </button>
    </div>
  );

  if (isLoading) {
    return (
      <>
        {backButton}
        <div className="max-w-360 mb-4">
          <div
            className="rounded-2xl overflow-hidden"
            style={{ background: 'white', border: '1px solid #F1F5F9' }}
          >
            <div className="px-6 pt-5 pb-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gray-200 animate-pulse shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-48 bg-gray-200 rounded animate-pulse" />
                  <div className="h-3.5 w-64 bg-gray-100 rounded animate-pulse" />
                </div>
              </div>
              <div className="h-4 w-80 bg-gray-100 rounded animate-pulse" />
              <div className="h-4 w-32 bg-gray-100 rounded animate-pulse" />
            </div>
            <div className="px-4 py-3 h-12" style={{ borderTop: '1.5px solid #F1F5F9' }} />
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
      {data && <PrintableProfile data={data} />}
      <AddApplicantSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        applicantId={candidateId}
      />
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
                middle_name: applicant.middle_name,
                last_name: applicant.last_name,
              }
            : null
        }
      />

      {backButton}

      <div className="max-w-360 mb-4">
        <div className="rounded-2xl" style={{ background: 'white', border: '1px solid #F1F5F9' }}>
          <div className="px-6 pt-5 pb-4">
            <ApplicationsProfileHeader
              applicant={applicant}
              job={job}
              tags={tags}
              onTagsChange={setLocalTags}
              isDisqualified={applicant.is_disqualified}
              isStarred={isStarred}
            />
          </div>
          <ApplicationsActionToolbar
            applicant={applicant}
            isStarred={isStarred}
            canRemove={data?.application.status === 'APPLIED'}
            onAction={(action) => {
              if (action === 'star') {
                starApplicant({ candidateId: data!.candidate.id, starred: !isStarred });
              } else if (action === 'edit') {
                setEditOpen(true);
              } else if (action === 'remove-from-job') {
                setDeleteOpen(true);
              }
            }}
            onMoveStage={(stage: string) =>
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
            onRestore={() => setRestoreOpen(true)}
            onEmail={() => setEmailOpen(true)}
            onSchedule={() => setScheduleOpen(true)}
          />
        </div>
      </div>
      <RestoreModal
        open={restoreOpen}
        onClose={() => setRestoreOpen(false)}
        isPending={isPending}
        onConfirm={() =>
          moveStage(
            {
              candidateId: data!.candidate.id,
              applicationId: data!.application.id,
              stage: 'applied',
            },
            {
              onSuccess: () => {
                setPipelineStage('applied');
                setRestoreOpen(false);
              },
            },
          )
        }
      />
      <ConfirmDialog
        open={deleteOpen}
        title="Remove from job?"
        description="The candidate record is preserved — only the link to this job is removed. This cannot be undone."
        confirmLabel="Remove"
        variant="danger"
        isPending={isDeleting}
        onConfirm={() =>
          deleteApplication(data!.application.id, {
            onSuccess: () => router.push('/recruit/applicants'),
            onError: () => setDeleteOpen(false),
          })
        }
        onCancel={() => setDeleteOpen(false)}
      />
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
