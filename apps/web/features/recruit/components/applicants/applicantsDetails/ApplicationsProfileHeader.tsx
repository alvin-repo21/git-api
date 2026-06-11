'use client';
import { MapPin, Phone, Mail, Star } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { initials, SOURCE_LABELS, STAGE_COLORS } from './applicantUtils';
import { candidateGradient } from '../../../lib/format';
import ApplicantTagEditor from './ApplicantsTagEditor';
import type { CandidateTag } from '../../../api/applicants';

interface Applicant {
  id: string;
  applicationId: string;
  first_name: string;
  last_name: string;
  current_title?: string | null;
  education?: string | null;
  email?: string | null;
  phone?: string | null;
  address_line_1?: string | null;
  address_line_2?: string | null;
  town?: string | null;
  county?: string | null;
  postcode?: string | null;
  pipeline_stage?: string | null;
  source?: string | null;
  rating?: number | null;
}

interface Job {
  id: string;
  title: string;
}

interface Props {
  applicant: Applicant;
  job?: Job | null;
  tags: CandidateTag[];
  onTagsChange: (tags: CandidateTag[]) => void;
  isDisqualified?: boolean;
  isStarred?: boolean;
}

export default function ApplicationsProfileHeader({
  applicant,
  job,
  tags,
  onTagsChange,
  isDisqualified,
  isStarred = false,
}: Props) {
  const router = useRouter();
  const name = `${applicant.first_name || ''} ${applicant.last_name || ''}`.trim();
  const [g1, g2] = candidateGradient(name);
  const ini = initials(applicant.first_name, applicant.last_name);
  const stageColor =
    STAGE_COLORS[(applicant.pipeline_stage ?? '') as keyof typeof STAGE_COLORS] ?? '#9CA3AF';
  const stageLabel = applicant.pipeline_stage
    ? applicant.pipeline_stage.charAt(0).toUpperCase() + applicant.pipeline_stage.slice(1)
    : 'New';

  const structuredParts = [
    applicant.address_line_1,
    applicant.address_line_2,
    applicant.town,
    applicant.county,
    applicant.postcode,
  ].filter(Boolean) as string[];
  const fullAddress = structuredParts.join(', ');
  const showAddress = fullAddress.length > 0;
  const isTruncated = fullAddress.length > 120;
  const displayAddress = isTruncated ? fullAddress.slice(0, 120) + '…' : fullAddress;
  const mapsUrl = applicant.postcode
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(applicant.postcode)}`
    : null;
  const sourceLabel = applicant.source
    ? (SOURCE_LABELS[applicant.source as keyof typeof SOURCE_LABELS] ?? applicant.source)
    : null;

  return (
    <div className="flex items-start gap-3">
      <div className="relative shrink-0">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-[16px] font-black"
          style={{ background: `linear-gradient(135deg,${g1},${g2})` }}
        >
          {ini}
        </div>
        {isStarred && (
          <span
            className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
            style={{ background: '#FFFFFF', boxShadow: '0 0 0 1.5px #F1F5F9' }}
          >
            <Star size={11} fill="#EAB308" style={{ color: '#EAB308' }} />
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        {/* Name */}
        <h1 className="text-[20px] font-black text-gray-900 leading-tight">{name}</h1>
        {applicant.current_title && (
          <p className="text-[12px] text-gray-500 mt-0.5">{applicant.current_title}</p>
        )}

        {/* Contact info */}
        <div className="flex items-center gap-4 mt-1.5 flex-wrap">
          {applicant.email && (
            <a
              href={`mailto:${applicant.email}`}
              className="flex items-center gap-1.5 text-[12px] text-gray-600 hover:text-blue-600 transition-colors"
            >
              <Mail size={12} className="text-gray-400 shrink-0" />
              {applicant.email}
            </a>
          )}
          {applicant.phone && (
            <a
              href={`tel:${applicant.phone}`}
              className="flex items-center gap-1.5 text-[12px] text-gray-600 hover:text-blue-600 transition-colors"
            >
              <Phone size={12} className="text-gray-400 shrink-0" />
              {applicant.phone}
            </a>
          )}
          {showAddress && (
            <span className="flex items-start gap-1.5 text-[12px] text-gray-600">
              {mapsUrl ? (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 mt-px hover:opacity-70 transition-opacity"
                  aria-label="Open in Google Maps"
                >
                  <MapPin size={12} className="text-indigo-500" />
                </a>
              ) : (
                <MapPin size={12} className="text-gray-400 shrink-0 mt-px" />
              )}
              <span
                title={isTruncated ? fullAddress : undefined}
                className="break-words"
              >
                {displayAddress}
              </span>
            </span>
          )}
        </div>

        {/* Tags */}
        <div className="mt-2">
          <ApplicantTagEditor applicationId={applicant.applicationId} tags={tags} onTagsChange={onTagsChange} />
        </div>
      </div>

      {/* Right: job title + stage + source */}
      <div className="shrink-0 flex flex-col items-end gap-1.5">
        <div className="flex items-center gap-2">
          {job && (
            <button
              onClick={() => router.push(`/recruit/jobs/${job.id}`)}
              className="text-[13px] font-semibold text-gray-700 hover:text-blue-600 transition-colors"
            >
              {job.title}
            </button>
          )}
          <span
            className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold"
            style={{ background: stageColor + '22', color: stageColor, border: `1px solid ${stageColor}40` }}
          >
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: stageColor }} />
            {stageLabel}
          </span>
          {isDisqualified && (
            <span
              className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white shrink-0"
              style={{ background: '#DC2626' }}
            >
              Disqualified
            </span>
          )}
        </div>
        {sourceLabel && (
          <span className="text-[12px] text-gray-400">via {sourceLabel}</span>
        )}
      </div>
    </div>
  );
}
