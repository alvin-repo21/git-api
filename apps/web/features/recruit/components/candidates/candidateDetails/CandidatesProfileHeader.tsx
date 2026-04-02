'use client';
import { MapPin, Phone, Mail, Star } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { nameToColor, initials, SOURCE_LABELS, STAGE_COLORS } from './applicantUtils';
import ApplicantTagEditor from './ApplicantsTagEditor';

interface Applicant {
  id: string;
  first_name: string;
  last_name: string;
  current_title?: string | null;
  education?: string | null;
  email?: string | null;
  phone?: string | null;
  location_city?: string | null;
  location_country?: string | null;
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
  tags: string[];
  onTagsChange: (tags: string[]) => void;
}

export default function CandidateProfileHeader({ applicant, job, tags, onTagsChange }: Props) {
  const router = useRouter();
  const name = `${applicant.first_name || ''} ${applicant.last_name || ''}`.trim();
  const [g1 = '#6366F1', g2 = '#818CF8'] = nameToColor(name) ?? [];
  const ini = initials(applicant.first_name, applicant.last_name);
  const stageColor =
    STAGE_COLORS[(applicant.pipeline_stage ?? '') as keyof typeof STAGE_COLORS] ?? '#9CA3AF';
  const stageLabel = applicant.pipeline_stage
    ? applicant.pipeline_stage.charAt(0).toUpperCase() + applicant.pipeline_stage.slice(1)
    : 'New';

  return (
    <div className="px-8 py-6" style={{ background: 'white', borderBottom: '1.5px solid #F1F5F9' }}>
      <div className="flex items-start gap-6">
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-[22px] font-black shrink-0"
          style={{ background: `linear-gradient(135deg,${g1},${g2})` }}
        >
          {ini}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <h1 className="text-[24px] font-black text-gray-900 leading-tight">{name}</h1>
              {applicant.current_title && (
                <div className="text-[15px] text-gray-500 font-medium mt-0.5">
                  {applicant.current_title}
                </div>
              )}
              {applicant.education && (
                <div className="text-[13px] text-gray-400 mt-0.5">{applicant.education}</div>
              )}
              <div className="flex items-center gap-4 mt-2 flex-wrap">
                {(applicant.location_city || applicant.location_country) && (
                  <span className="flex items-center gap-1 text-[13px] text-gray-500">
                    <MapPin size={13} className="text-gray-400" />
                    {[applicant.location_city, applicant.location_country]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                )}
                {applicant.phone && (
                  <a
                    href={`tel:${applicant.phone}`}
                    className="flex items-center gap-1 text-[13px] text-gray-500 hover:text-blue-600 transition-colors"
                  >
                    <Phone size={13} className="text-gray-400" />
                    {applicant.phone}
                  </a>
                )}
                {applicant.email && (
                  <a
                    href={`mailto:${applicant.email}`}
                    className="flex items-center gap-1 text-[13px] text-blue-600 hover:underline"
                  >
                    <Mail size={13} />
                    {applicant.email}
                  </a>
                )}
              </div>
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                <ApplicantTagEditor tags={tags} onTagsChange={onTagsChange} />
              </div>
            </div>

            <div className="shrink-0 text-right space-y-2">
              {job && (
                <div>
                  <button
                    onClick={() => router.push(`/recruit/jobs/${job.id}`)}
                    className="text-[14px] font-semibold hover:underline transition-colors"
                    style={{ color: '#111827' }}
                  >
                    {job.title}
                  </button>
                  <span className="text-[14px] text-gray-400 mx-1">·</span>
                  <span className="text-[14px] font-semibold" style={{ color: stageColor }}>
                    {stageLabel}
                  </span>
                </div>
              )}
              {applicant.source && (
                <div className="text-[12px] text-gray-400">
                  via{' '}
                  {SOURCE_LABELS[applicant.source as keyof typeof SOURCE_LABELS] ??
                    applicant.source}
                </div>
              )}
              {(applicant.rating ?? 0) > 0 && (
                <div className="flex items-center gap-0.5 justify-end">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={14}
                      fill={n <= (applicant.rating ?? 0) ? '#F59E0B' : 'none'}
                      style={{ color: n <= (applicant.rating ?? 0) ? '#F59E0B' : '#E5E7EB' }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
