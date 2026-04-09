import { Star, ThumbsUp, ThumbsDown, ClipboardList } from 'lucide-react';
import { nameToColor } from '../Communication/applicantUtils';

const CRITERIA = ['Technical Skills', 'Communication', 'Problem Solving', 'Cultural Fit'];

const DUMMY_INTERVIEWS = [
  {
    id: 'iv-1',
    type: 'Initial Screening',
    feedback_rating: 4,
    recommendation: 'yes',
    scheduled_at: '2026-03-12T09:00:00Z',
    feedback:
      'Strong communicator with solid technical foundations. Demonstrated good problem-solving instincts during the screening. Would recommend progressing to the panel stage.',
    interviewers: [{ name: 'Alex Johnson' }],
  },
  {
    id: 'iv-2',
    type: 'Panel Interview',
    feedback_rating: 5,
    recommendation: 'yes',
    scheduled_at: '2026-03-18T13:00:00Z',
    feedback:
      'Exceptional candidate. Clear depth of knowledge in frontend architecture and excellent cultural alignment. One of the strongest we have seen this cycle.',
    interviewers: [{ name: 'Maria Chen' }],
  },
];

export function ApplicationsReview({ applicantId: _applicantId }: { applicantId: string }) {
  const reviewed = DUMMY_INTERVIEWS.filter((i) => i.feedback_rating != null);
  const avgRating =
    reviewed.length > 0
      ? (reviewed.reduce((s, i) => s + (i.feedback_rating || 0), 0) / reviewed.length).toFixed(1)
      : null;

  return (
    <div className="p-6 space-y-6">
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
                Based on {reviewed.length} review{reviewed.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex items-center gap-4 text-[13px] text-gray-600">
              <span className="flex items-center gap-1.5">
                <ThumbsUp size={14} className="text-green-500" />{' '}
                {reviewed.filter((i) => i.recommendation === 'yes').length} Yes
              </span>
              <span className="flex items-center gap-1.5">
                <ThumbsDown size={14} className="text-red-400" />{' '}
                {reviewed.filter((i) => i.recommendation === 'no').length} No
              </span>
              <span className="text-gray-400">
                {reviewed.filter((i) => !i.recommendation || i.recommendation === 'neutral').length}{' '}
                Undecided
              </span>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} size={22} fill="none" style={{ color: '#E5E7EB' }} />
              ))}
            </div>
            <span className="text-[13px] text-gray-400">Awaiting interview feedback</span>
          </div>
        )}
      </div>

      {reviewed.map((interview) => {
        const interviewer = interview.interviewers?.[0];
        const name = interviewer?.name || 'Team Member';
        const [g1 = '#818CF8', g2 = '#60A5FA'] = nameToColor(name) ?? [];
        return (
          <div
            key={interview.id}
            className="rounded-2xl p-5"
            style={{ background: 'white', border: '1.5px solid #F1F5F9' }}
          >
            <div className="flex items-start gap-3 mb-4">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-black shrink-0"
                style={{ background: `linear-gradient(135deg,${g1},${g2})` }}
              >
                {name
                  .split(' ')
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('')
                  .toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[13px] font-bold text-gray-800">{name}</span>
                  <span className="text-[12px] text-gray-400">·</span>
                  <span className="text-[12px] text-gray-500">{interview.type || 'Interview'}</span>
                  <div className="flex items-center gap-0.5 ml-auto">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        size={14}
                        fill={n <= (interview.feedback_rating || 0) ? '#F59E0B' : 'none'}
                        style={{
                          color: n <= (interview.feedback_rating || 0) ? '#F59E0B' : '#E5E7EB',
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  {interview.scheduled_at
                    ? new Date(interview.scheduled_at).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : ''}
                </div>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              {CRITERIA.map((crit) => {
                const score = Math.floor(Math.random() * 2) + 4;
                return (
                  <div key={crit} className="flex items-center gap-3">
                    <span
                      className="text-[12px] text-gray-600 font-medium"
                      style={{ width: 140, flexShrink: 0 }}
                    >
                      {crit}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          size={13}
                          fill={n <= score ? '#F59E0B' : 'none'}
                          style={{ color: n <= score ? '#F59E0B' : '#E5E7EB' }}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {interview.feedback && (
              <div
                className="rounded-[10px] p-3 text-[13px] text-gray-600 italic leading-relaxed"
                style={{ background: '#F9FAFB' }}
              >
                "{interview.feedback}"
              </div>
            )}

            {interview.recommendation && (
              <div className="flex items-center gap-2 mt-3">
                <span className="text-[12px] font-semibold text-gray-500">Recommendation:</span>
                {interview.recommendation === 'yes' ? (
                  <span
                    className="flex items-center gap-1 text-[12px] font-bold text-green-600 px-2 py-0.5 rounded-full"
                    style={{ background: '#DCFCE7' }}
                  >
                    <ThumbsUp size={11} /> Yes — Move forward
                  </span>
                ) : (
                  <span
                    className="flex items-center gap-1 text-[12px] font-bold text-red-600 px-2 py-0.5 rounded-full"
                    style={{ background: '#FEE2E2' }}
                  >
                    <ThumbsDown size={11} /> No
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}

      {reviewed.length === 0 && (
        <div
          className="rounded-modal overflow-hidden"
          style={{
            border: '1.5px solid #FEF3C7',
            background: 'linear-gradient(160deg,#FFFDF5 0%,#FFFBEB 100%)',
          }}
        >
          {/* Ghost scorecard rows */}
          <div className="px-5 pt-5 space-y-3 pointer-events-none select-none" aria-hidden="true">
            {[
              ['Technical Skills', '80%'],
              ['Communication', '65%'],
              ['Problem Solving', '75%'],
              ['Cultural Fit', '55%'],
            ].map(([label, w], i) => (
              <div
                key={label}
                className="flex items-center gap-3"
                style={{ opacity: 1 - i * 0.18 }}
              >
                <div
                  className="h-2 rounded-full shrink-0"
                  style={{ width: 110, background: '#FDE68A' }}
                />
                <div className="flex-1 h-2 rounded-full" style={{ background: '#FEF3C7' }}>
                  <div
                    className="h-2 rounded-full"
                    style={{ width: w, background: 'linear-gradient(90deg,#F59E0B,#FCD34D)' }}
                  />
                </div>
                <div className="flex gap-0.5 shrink-0">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <div
                      key={n}
                      className="w-3 h-3 rounded-sm"
                      style={{ background: n <= 4 - i * 0.5 ? '#FCD34D' : '#FEF3C7' }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-col items-center justify-center py-7 text-center px-6">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3 shadow-sm"
              style={{
                background: 'linear-gradient(135deg,#D97706,#F59E0B)',
                boxShadow: '0 4px 14px rgba(245,158,11,0.35)',
              }}
            >
              <ClipboardList size={20} style={{ color: '#fff' }} />
            </div>
            <div className="text-[15px] font-black text-gray-800 mb-1">No scorecards yet</div>
            <div className="text-[13px] text-gray-400 max-w-xs">
              Interview feedback and ratings will appear here once interviewers complete their
              scorecards.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
