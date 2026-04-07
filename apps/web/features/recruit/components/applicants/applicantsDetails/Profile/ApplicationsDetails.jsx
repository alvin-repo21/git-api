'use client';

import { AlertTriangle, CheckCircle, XCircle, ExternalLink, Clock } from 'lucide-react';
import { relativeTime, formatShortDate } from '../applicantUtils';

const MOCK_APPLICANT = {
  first_name: 'Sarah',
  last_name: 'Johnson',
  email: 'sarah.johnson@example.com',
  phone: '+44 7700 900123',
  location_city: 'London',
  location_country: 'UK',
  current_title: 'Senior Product Designer',
  experience_years: 6,
  notice_period: '4 weeks',
  salary_expectation: 75000,
  right_to_work: true,
  gdpr_consent: true,
  gdpr_consent_at: '2024-11-01T10:00:00Z',
  linkedin_url: null,
  portfolio_url: null,
  updated_at: '2025-03-15T09:30:00Z',
};

const screeningQuestions = [];
const answers = {};

export default function ApplicationsDetails() {
  const applicant = MOCK_APPLICANT;
  return (
    <>
      {(screeningQuestions?.length ?? 0) > 0 && (
        <div>
          <div className="text-[11px] font-black text-gray-400 uppercase tracking-wide mb-3">
            Screening Questions
          </div>
          <div className="rounded-[14px] divide-y" style={{ border: '1.5px solid #E5E7EB' }}>
            {screeningQuestions.map((q) => {
              const answer = answers[q.id];
              const isKnockout =
                q.is_knockout &&
                answer !== undefined &&
                String(answer).toLowerCase() === String(q.knockout_answer).toLowerCase();
              return (
                <div key={q.id} className={`p-4 ${isKnockout ? 'bg-red-50' : ''}`}>
                  <div className="flex items-start gap-2">
                    {isKnockout && (
                      <AlertTriangle size={14} className="text-red-500 mt-0.5 shrink-0" />
                    )}
                    <div>
                      <div className="text-[13px] font-semibold text-gray-700">
                        {q.question_text}
                      </div>
                      {isKnockout && (
                        <span
                          className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                          style={{ background: '#FEE2E2', color: '#DC2626' }}
                        >
                          Knockout answer
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="mt-1.5 ml-0">
                    {answer !== undefined ? (
                      <div className="flex items-center gap-1.5 text-[14px] text-gray-900 font-medium">
                        {q.question_type === 'yes_no' &&
                          (String(answer).toLowerCase() === 'yes' ? (
                            <CheckCircle size={14} className="text-green-500" />
                          ) : (
                            <XCircle size={14} className="text-red-500" />
                          ))}
                        {String(answer)}
                      </div>
                    ) : (
                      <div className="text-[13px] text-gray-400 italic">Not answered</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="text-[11px] font-black text-gray-400 uppercase tracking-wide">
            Candidate Details
          </div>
          {applicant.updated_at && (
            <span className="flex items-center gap-1 text-[11px] text-gray-400">
              <Clock size={10} />
              Updated {relativeTime(applicant.updated_at)}
            </span>
          )}
        </div>
        <div
          className="rounded-[14px] p-4"
          style={{ border: '1.5px solid #E5E7EB', background: 'white' }}
        >
          <div className="grid grid-cols-2 gap-x-8 gap-y-3">
            {[
              ['Full Name', `${applicant.first_name || ''} ${applicant.last_name || ''}`.trim()],
              ['Email', applicant.email],
              ['Phone', applicant.phone],
              [
                'Location',
                [applicant.location_city, applicant.location_country].filter(Boolean).join(', '),
              ],
              ['Current Title', applicant.current_title],
              [
                'Experience',
                applicant.experience_years
                  ? `${applicant.experience_years} year${applicant.experience_years !== 1 ? 's' : ''}`
                  : null,
              ],
              ['Notice Period', applicant.notice_period],
              [
                'Salary Expectation',
                applicant.salary_expectation
                  ? `£${Number(applicant.salary_expectation).toLocaleString()}`
                  : null,
              ],
              [
                'Right to Work',
                applicant.right_to_work === true
                  ? '✓ Confirmed'
                  : applicant.right_to_work === false
                    ? '✗ No'
                    : 'Not declared',
              ],
              [
                'GDPR Consent',
                applicant.gdpr_consent
                  ? `✓ Granted${applicant.gdpr_consent_at ? ` on ${formatShortDate(applicant.gdpr_consent_at)}` : ''}`
                  : '✗ Not given',
              ],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="flex flex-col">
                  <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wide">
                    {k}
                  </span>
                  <span className="text-[13px] text-gray-900 mt-0.5">{v}</span>
                </div>
              ))}
            {applicant.linkedin_url && (
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wide">
                  LinkedIn
                </span>
                <a
                  href={applicant.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[13px] text-blue-600 hover:underline mt-0.5"
                >
                  View profile <ExternalLink size={11} />
                </a>
              </div>
            )}
            {applicant.portfolio_url && (
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wide">
                  Portfolio
                </span>
                <a
                  href={applicant.portfolio_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[13px] text-blue-600 hover:underline mt-0.5"
                >
                  View portfolio <ExternalLink size={11} />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
