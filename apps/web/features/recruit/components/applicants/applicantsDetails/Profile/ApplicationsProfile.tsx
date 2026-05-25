'use client';

import { useApplicantDetail } from '../../../../hooks/useApplicantDetail';
import { useCandidateCvUrl } from '../../../../hooks/useCandidateCvUrl';
import ApplicationsDetails from './ApplicationsDetails';
import CVPreviewCard from './CVPreviewCard';

function extensionFromKey(key: string | null | undefined): 'pdf' | 'doc' | 'docx' | null {
  if (!key) return null;
  const lower = key.toLowerCase();
  if (lower.endsWith('.pdf')) return 'pdf';
  if (lower.endsWith('.docx')) return 'docx';
  if (lower.endsWith('.doc')) return 'doc';
  return null;
}

export function ApplicationsProfile({ applicantId }: { applicantId: string }) {
  const { data, isLoading, isError } = useApplicantDetail(applicantId);

  const candidateId = data?.candidate.id ?? null;
  const cvKey = data?.candidate.cvS3Key ?? null;
  const hasCv = !!cvKey;
  const cvUrlQuery = useCandidateCvUrl(candidateId, hasCv);

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
        <div className="rounded-[14px] bg-gray-100 animate-pulse" style={{ minHeight: 200 }} />
        <div className="rounded-[14px] bg-gray-100 animate-pulse h-48" />
      </div>
    );
  }

  if (isError || !data) {
    return <div className="p-6 text-[13px] text-red-500">Failed to load profile data.</div>;
  }

  const { candidate, application } = data;
  const displayName = [candidate.firstName, candidate.middleName, candidate.lastName].filter(Boolean).join(' ');

  const detailApplicant = {
    first_name: candidate.firstName,
    middle_name: candidate.middleName ?? null,
    last_name: candidate.lastName,
    email: candidate.email,
    phone: candidate.phone ?? null,
    address_line_1: candidate.addressLine1 ?? null,
    address_line_2: candidate.addressLine2 ?? null,
    town: candidate.town ?? null,
    county: candidate.county ?? null,
    postcode: candidate.postcode ?? null,
    legacy_location: candidate.legacyLocation ?? null,
    current_title: candidate.currentTitle ?? null,
    experience: candidate.experience ?? null,
    notice_period: candidate.noticePeriod ?? null,
    right_to_work: candidate.rightToWork ?? null,
    employment_preference: candidate.employmentPreference ?? null,
    gdpr_consent_at: candidate.gdprConsentAt ?? null,
    linkedin_url: candidate.linkedInUrl ?? null,
    updated_at: candidate.updatedAt ?? null,
    applied_at: application.appliedAt ?? null,
  };

  return (
    <div className="p-6 space-y-6">
      <div className="text-[11px] font-black text-gray-400 uppercase tracking-wide mb-3">
        Resume
      </div>
      <CVPreviewCard
        candidateId={candidateId}
        applicantId={applicantId}
        displayName={displayName}
        cvUrl={cvUrlQuery.data?.url ?? null}
        cvExtension={extensionFromKey(cvKey)}
        coverLetterText={candidate.coverLetterText ?? null}
      />
      <ApplicationsDetails applicant={detailApplicant} />
    </div>
  );
}
