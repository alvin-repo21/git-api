'use client';

import { useApplicantDetail } from '../../../../hooks/useApplicantDetail';
import ApplicationsDetails from './ApplicationsDetails';
import CVPreviewCard from './CVPreviewCard';

export function ApplicationsProfile({ applicantId }: { applicantId: string }) {
  const { data, isLoading, isError } = useApplicantDetail(applicantId);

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
    return (
      <div className="p-6 text-[13px] text-red-500">Failed to load profile data.</div>
    );
  }

  const { candidate, application } = data;

  const cvApplicant = {
    first_name: candidate.firstName,
    last_name: candidate.lastName,
    current_title: candidate.currentTitle ?? null,
    email: candidate.email,
    phone: candidate.phone ?? null,
    location_city: candidate.location ?? null,
    location_country: null as string | null,
    education: candidate.education ?? null,
    cv_url: null as string | null, // presigned URL not yet wired — show placeholder
  };

  const detailApplicant = {
    first_name: candidate.firstName,
    last_name: candidate.lastName,
    email: candidate.email,
    phone: candidate.phone ?? null,
    location: candidate.location ?? null,
    current_title: candidate.currentTitle ?? null,
    experience: candidate.experience ?? null,
    notice_period: candidate.noticePeriod ?? null,
    right_to_work: candidate.rightToWork ?? null,
    gdpr_consent_at: candidate.gdprConsentAt ?? null,
    linkedin_url: candidate.linkedInUrl ?? null,
    updated_at: candidate.updatedAt,
    applied_at: application.appliedAt ?? null,
  };

  return (
    <div className="p-6 space-y-6">
      <div className="text-[11px] font-black text-gray-400 uppercase tracking-wide mb-3">
        Resume
      </div>
      <CVPreviewCard applicant={cvApplicant} />
      <ApplicationsDetails applicant={detailApplicant} />
    </div>
  );
}
