'use client';

import { Star, ThumbsUp, ThumbsDown } from 'lucide-react';
import { useApplicantDetail } from '../../../../hooks/useApplicantDetail';
import { nameToColor } from '../Communication/applicantUtils';

interface Scorecard {
  interviewId: string;
  interviewType: string;
  scheduledAt: string;
  overallRating: number;
  recommendation: string;
  sections: Record<string, { rating?: number; notes?: string }> | null;
  notes: string | null;
  submittedAt: string;
}

const INTERVIEW_TYPE_LABEL: Record<string, string> = {
  PHONE: 'Phone Interview',
  VIDEO: 'Video Interview',
  IN_PERSON: 'In-Person Interview',
  TECHNICAL: 'Technical Interview',
  PANEL: 'Panel Interview',
};

function recommendationBucket(rec: string): 'yes' | 'no' | 'neutral' {
  if (rec === 'STRONG_HIRE' || rec === 'HIRE') return 'yes';
  if (rec === 'NO_HIRE' || rec === 'STRONG_NO_HIRE') return 'no';
  return 'neutral';
}

const RECOMMENDATION_LABEL: Record<string, string> = {
  STRONG_HIRE: 'Strong hire',
  HIRE: 'Hire',
  NEUTRAL: 'Neutral',
  NO_HIRE: 'No hire',
  STRONG_NO_HIRE: 'Strong no hire',
};

export function ApplicationsReview({ applicantId }: { applicantId: string }) {
  const { data, isLoading, isError } = useApplicantDetail(applicantId);

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="rounded-2xl p-5 bg-gray-50 animate-pulse h-24" />
        <div className="rounded-2xl p-5 bg-gray-50 animate-pulse h-40" />
      </div>
    );
  }

  if (isError || !data) {
    return <div className="p-6 text-[13px] text-red-500">Failed to load review data.</div>;
  }

  const scorecards = data.scorecards as Scorecard[];
  const avgRating =
    scorecards.length > 0
      ? (scorecards.reduce((s, sc) => s + sc.overallRating, 0) / scorecards.length).toFixed(1)
      : null;

  return (
    <div className="p-6 space-y-6">
      {/* Overall Score */}
      <div
        className="rounded-2xl p-5"
        style={{ background: 'white', border: '1.5px solid #F1F5F9' }}
      >
        <div className="text-[11px] font-black text-gray-400 uppercase tracking-wide mb-3">
          Overall Score
        </div>
        {avgRating !== null ? (
          <>
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    size={24}
                    fill={n <= Math.round(parseFloat(avgRating)) ? '#F59E0B' : 'none'}
                    style={{
                      color: n <= Math.round(parseFloat(avgRating)) ? '#F59E0B' : '#E5E7EB',
                    }}
                  />
                ))}
              </div>
              <span className="text-[22px] font-black text-gray-900">{avgRating} / 5</span>
              <span className="text-[12px] text-gray-400">
                Based on {scorecards.length} review{scorecards.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex items-center gap-4 text-[13px] text-gray-600">
              <span className="flex items-center gap-1.5">
                <ThumbsUp size={14} className="text-green-500" />{' '}
                {scorecards.filter((sc) => recommendationBucket(sc.recommendation) === 'yes').length} Yes
              </span>
              <span className="flex items-center gap-1.5">
                <ThumbsDown size={14} className="text-red-400" />{' '}
                {scorecards.filter((sc) => recommendationBucket(sc.recommendation) === 'no').length} No
              </span>
              <span className="text-gray-400">
                {scorecards.filter((sc) => recommendationBucket(sc.recommendation) === 'neutral').length}{' '}
                Undecided
              </span>
            </div>
          </>
        ) : (
          <p className="text-[13px] text-gray-400">
            No reviews submitted yet. Interview feedback will appear here after interviews are
            completed.
          </p>
        )}
      </div>

      {/* Per-scorecard cards */}
      {scorecards.map((sc) => {
        const interviewLabel = INTERVIEW_TYPE_LABEL[sc.interviewType] ?? sc.interviewType;
        const [g1 = '#818CF8', g2 = '#60A5FA'] = nameToColor(interviewLabel) ?? [];
        const initials = interviewLabel
          .split(' ')
          .slice(0, 2)
          .map((w: string) => w[0])
          .join('')
          .toUpperCase();
        const bucket = recommendationBucket(sc.recommendation);
        const sectionEntries = sc.sections ? Object.entries(sc.sections) : [];

        return (
          <div
            key={sc.interviewId}
            className="rounded-2xl p-5"
            style={{ background: 'white', border: '1.5px solid #F1F5F9' }}
          >
            <div className="flex items-start gap-3 mb-4">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-black shrink-0"
                style={{ background: `linear-gradient(135deg,${g1},${g2})` }}
              >
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[13px] font-bold text-gray-800">{interviewLabel}</span>
                  <div className="flex items-center gap-0.5 ml-auto">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        size={14}
                        fill={n <= sc.overallRating ? '#F59E0B' : 'none'}
                        style={{ color: n <= sc.overallRating ? '#F59E0B' : '#E5E7EB' }}
                      />
                    ))}
                  </div>
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  {new Date(sc.scheduledAt).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </div>
              </div>
            </div>

            {sectionEntries.length > 0 && (
              <div className="space-y-2 mb-4">
                {sectionEntries.map(([criterion, val]) => (
                  <div key={criterion} className="flex items-center gap-3">
                    <span
                      className="text-[12px] text-gray-600 font-medium"
                      style={{ width: 140, flexShrink: 0 }}
                    >
                      {criterion}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          size={13}
                          fill={n <= (val.rating ?? 0) ? '#F59E0B' : 'none'}
                          style={{ color: n <= (val.rating ?? 0) ? '#F59E0B' : '#E5E7EB' }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {sc.notes && (
              <div
                className="rounded-[10px] p-3 text-[13px] text-gray-600 italic leading-relaxed"
                style={{ background: '#F9FAFB' }}
              >
                "{sc.notes}"
              </div>
            )}

            <div className="flex items-center gap-2 mt-3">
              <span className="text-[12px] font-semibold text-gray-500">Recommendation:</span>
              {bucket === 'yes' ? (
                <span
                  className="flex items-center gap-1 text-[12px] font-bold text-green-600 px-2 py-0.5 rounded-full"
                  style={{ background: '#DCFCE7' }}
                >
                  <ThumbsUp size={11} /> {RECOMMENDATION_LABEL[sc.recommendation]}
                </span>
              ) : bucket === 'no' ? (
                <span
                  className="flex items-center gap-1 text-[12px] font-bold text-red-600 px-2 py-0.5 rounded-full"
                  style={{ background: '#FEE2E2' }}
                >
                  <ThumbsDown size={11} /> {RECOMMENDATION_LABEL[sc.recommendation]}
                </span>
              ) : (
                <span
                  className="flex items-center gap-1 text-[12px] font-bold text-gray-500 px-2 py-0.5 rounded-full"
                  style={{ background: '#F3F4F6' }}
                >
                  {RECOMMENDATION_LABEL[sc.recommendation]}
                </span>
              )}
            </div>
          </div>
        );
      })}

      {/* Empty scorecard state — matches design */}
      {scorecards.length === 0 && (
        <div
          className="rounded-2xl p-6 text-center"
          style={{ border: '1.5px dashed #E5E7EB', background: '#F9FAFB' }}
        >
          <p className="text-[13px] text-gray-400">
            No interview scorecards submitted yet. Feedback will appear here after interviews are
            completed.
          </p>
        </div>
      )}
    </div>
  );
}
