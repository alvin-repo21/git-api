'use client';

import { useState } from 'react';
import {
  Mail,
  Calendar,
  ThumbsDown,
  ChevronDown,
  MapPin,
  Phone,
  Star,
  FileText,
  CheckCircle,
  User,
} from 'lucide-react';
import { nameToColor, relativeTime } from './jobUtils';
import ApplicantCommentsTab from './ApplicantCommentsTab';
import ApplicantTagEditor from './ApplicantTagEditor';

const STAGE_OPTIONS = [
  'new',
  'screening',
  'interview',
  'assessment',
  'offer',
  'hired',
  'rejected',
  'withdrawn',
];
const STAGE_COLORS: Record<string, string> = {
  new: '#4F46E5',
  screening: '#F59E0B',
  interview: '#10B981',
  assessment: '#8B5CF6',
  offer: '#EC4899',
  hired: '#22C55E',
  rejected: '#EF4444',
  withdrawn: '#9CA3AF',
};
const SOURCE_LABELS: Record<string, string> = {
  linkedin: 'LinkedIn',
  indeed: 'Indeed',
  reed: 'Reed',
  direct: 'Direct',
  referral: 'Referral',
  cv_library: 'CV-Library',
};
const TABS = ['Profile', 'Timeline', 'Communication', 'Review', 'Comments'];

interface Props {
  applicant: any;
  tags: string[];
  onTagsChange: (tags: string[]) => void;
  stages: { id: string; name: string; color: string }[];
  onMoveStage: (ids: string[], stage: string) => void;
  currentUser?: any;
}

export default function ApplicantDetailPanel({
  applicant,
  tags,
  onTagsChange,
  stages: _stages,
  onMoveStage,
  currentUser,
}: Props) {
  const [activeTab, setActiveTab] = useState('Profile');
  const [stageOpen, setStageOpen] = useState(false);

  if (!applicant) {
    return (
      <div
        className="flex flex-col items-center justify-center h-full"
        style={{ background: '#FAFAFA' }}
      >
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
          style={{ background: '#F3F4F6' }}
        >
          <User size={28} style={{ color: '#D1D5DB' }} />
        </div>
        <div className="text-[14px] font-semibold text-gray-500">Select a candidate</div>
        <div className="text-[12px] text-gray-400 mt-1">
          Click any name on the left to view their profile
        </div>
      </div>
    );
  }

  const name = `${applicant.first_name || ''} ${applicant.last_name || ''}`.trim();
  const [g1 = '#818CF8', g2 = '#60A5FA'] = nameToColor(name) ?? [];
  const stageColor = STAGE_COLORS[applicant.pipeline_stage] || '#9CA3AF';
  const stageLabel = applicant.pipeline_stage
    ? applicant.pipeline_stage.charAt(0).toUpperCase() + applicant.pipeline_stage.slice(1)
    : 'New';

  return (
    <div className="flex flex-col h-full" style={{ background: 'white' }}>
      <div
        className="shrink-0 px-5 py-3 flex items-center gap-2 flex-wrap"
        style={{ borderBottom: '1.5px solid #F1F5F9' }}
      >
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-bold text-white"
          style={{ background: 'linear-gradient(135deg,#1D4ED8,#2563EB)' }}
        >
          <Mail size={11} /> Email
        </button>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-bold transition-colors hover:bg-gray-50"
          style={{ border: '1.5px solid #E5E7EB', color: '#374151' }}
        >
          <Calendar size={11} /> Schedule
        </button>
        <div className="flex-1" />
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-bold"
          style={{ border: '1.5px solid #FCA5A5', color: '#DC2626', background: '#FEF2F2' }}
        >
          <ThumbsDown size={11} /> Disqualify
        </button>
        <div className="relative">
          <button
            onClick={() => setStageOpen((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-bold"
            style={{
              background: stageColor + '18',
              color: stageColor,
              border: `1.5px solid ${stageColor}40`,
            }}
          >
            {stageLabel} <ChevronDown size={11} />
          </button>
          {stageOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setStageOpen(false)} />
              <div
                className="absolute right-0 top-9 z-20 w-44 rounded-xl shadow-lg py-1"
                style={{ background: 'white', border: '1px solid #F1F5F9' }}
              >
                {STAGE_OPTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setStageOpen(false);
                      onMoveStage([applicant.id], s);
                    }}
                    className="w-full text-left px-4 py-2 text-[12px] font-semibold flex items-center gap-2 hover:bg-gray-50"
                    style={{ color: STAGE_COLORS[s] || '#374151' }}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ background: STAGE_COLORS[s] || '#9CA3AF' }}
                    />
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                    {s === applicant.pipeline_stage && (
                      <CheckCircle size={11} className="ml-auto" />
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="shrink-0 px-5 py-4" style={{ borderBottom: '1.5px solid #F1F5F9' }}>
        <div className="flex items-start gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-[18px] font-black shrink-0"
            style={{ background: `linear-gradient(135deg,${g1},${g2})` }}
          >
            {`${(applicant.first_name || '')[0] || ''}${(applicant.last_name || '')[0] || ''}`.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[17px] font-black text-gray-900">{name}</div>
            {applicant.current_title && (
              <div className="text-[12px] text-gray-500 mt-0.5">{applicant.current_title}</div>
            )}
            <div className="flex items-center gap-3 mt-1 flex-wrap">
              {applicant.email && (
                <a
                  href={`mailto:${applicant.email}`}
                  className="flex items-center gap-1 text-[11px] text-blue-600 font-medium hover:underline"
                >
                  <Mail size={9} />
                  {applicant.email}
                </a>
              )}
              {applicant.phone && (
                <span className="flex items-center gap-1 text-[11px] text-gray-500">
                  <Phone size={9} />
                  {applicant.phone}
                </span>
              )}
              {applicant.location && (
                <span className="flex items-center gap-1 text-[11px] text-gray-500">
                  <MapPin size={9} />
                  {applicant.location}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span
                className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                style={{ background: stageColor + '18', color: stageColor }}
              >
                {stageLabel}
              </span>
              {applicant.source && (
                <span className="text-[11px] text-gray-400">
                  via {SOURCE_LABELS[applicant.source] || applicant.source}
                </span>
              )}
              {applicant.rating > 0 && (
                <span className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={11}
                      fill={n <= applicant.rating ? '#F59E0B' : 'none'}
                      style={{ color: n <= applicant.rating ? '#F59E0B' : '#D1D5DB' }}
                    />
                  ))}
                </span>
              )}
            </div>
            <div className="mt-2">
              <ApplicantTagEditor
                applicantId={applicant.id}
                tags={tags}
                onTagsChange={onTagsChange}
              />
            </div>
          </div>
        </div>
      </div>

      <div
        className="shrink-0 px-5 flex items-center gap-1"
        style={{ borderBottom: '1.5px solid #F1F5F9' }}
      >
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="py-3 px-1 text-[12px] font-bold transition-all mr-4 relative"
            style={{ color: activeTab === tab ? '#111827' : '#9CA3AF' }}
          >
            {tab}
            {activeTab === tab && (
              <div
                className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                style={{ background: '#1D4ED8' }}
              />
            )}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === 'Profile' && <ProfileTab applicant={applicant} />}
        {activeTab === 'Timeline' && <TimelineTab applicant={applicant} />}
        {activeTab === 'Communication' && <CommunicationTab />}
        {activeTab === 'Review' && <ReviewTab applicant={applicant} />}
        {activeTab === 'Comments' && (
          <ApplicantCommentsTab applicantId={applicant.id} currentUser={currentUser} />
        )}
      </div>
    </div>
  );
}

function ProfileTab({ applicant }: { applicant: any }) {
  return (
    <div className="p-5 space-y-4">
      <div
        className="rounded-[14px] p-4"
        style={{ background: 'white', border: '1px solid #F1F5F9' }}
      >
        <div className="text-[11px] font-black text-gray-400 uppercase tracking-wide mb-3">
          Application Details
        </div>
        <div className="space-y-2">
          {[
            [
              'Applied',
              applicant.applied_at
                ? new Date(applicant.applied_at).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : '—',
            ],
            [
              'Source',
              applicant.source
                ? applicant.source
                    .replace('_', ' ')
                    .replace(/\b\w/g, (c: string) => c.toUpperCase())
                : '—',
            ],
            [
              'Stage',
              applicant.pipeline_stage
                ? applicant.pipeline_stage.charAt(0).toUpperCase() +
                  applicant.pipeline_stage.slice(1)
                : '—',
            ],
            ['Right to Work', applicant.right_to_work ? 'Confirmed' : 'Not confirmed'],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between text-[12px]">
              <span className="text-gray-500">{k}</span>
              <span className="font-semibold text-gray-800">{v}</span>
            </div>
          ))}
        </div>
      </div>
      {applicant.cover_letter_text && (
        <div
          className="rounded-[14px] p-4"
          style={{ background: '#F9FAFB', border: '1px solid #F1F5F9' }}
        >
          <div className="flex items-center gap-2 mb-2">
            <FileText size={12} style={{ color: '#6B7280' }} />
            <span className="text-[12px] font-bold text-gray-700">Cover Letter</span>
          </div>
          <p className="text-[12px] text-gray-600 leading-relaxed">{applicant.cover_letter_text}</p>
        </div>
      )}
    </div>
  );
}

function TimelineTab({ applicant }: { applicant: any }) {
  return (
    <div className="p-5">
      <div className="relative">
        <div className="absolute left-4 top-0 bottom-0 w-px" style={{ background: '#E5E7EB' }} />
        <div className="flex items-start gap-3 relative">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10"
            style={{ background: '#DCFCE718', border: '2px solid #22C55E' }}
          >
            <CheckCircle size={12} style={{ color: '#22C55E' }} />
          </div>
          <div className="flex-1 pt-1">
            <div className="text-[12px] font-semibold text-gray-700">Application submitted</div>
            <div className="text-[11px] text-gray-400 mt-0.5">
              {relativeTime(applicant.applied_at)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CommunicationTab() {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
        style={{ background: '#EFF6FF' }}
      >
        <Mail size={20} style={{ color: '#2563EB' }} />
      </div>
      <div className="text-[14px] font-bold text-gray-700 mb-1">No emails yet</div>
      <div className="text-[12px] text-gray-400">
        Use the Email button above to send a message to this candidate.
      </div>
    </div>
  );
}

function ReviewTab({ applicant }: { applicant: any }) {
  return (
    <div className="p-5 space-y-4">
      <div
        className="rounded-[14px] p-4"
        style={{ background: 'white', border: '1px solid #F1F5F9' }}
      >
        <div className="text-[12px] font-bold text-gray-700 mb-3">Overall Recommendation</div>
        <div className="flex items-center gap-2 flex-wrap">
          {['Strong Yes', 'Yes', 'Neutral', 'No', 'Strong No'].map((r) => (
            <button
              key={r}
              className="px-3 py-1.5 rounded-full text-[11px] font-semibold hover:opacity-80 transition-all"
              style={{ border: '1.5px solid #E5E7EB', color: '#6B7280' }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>
      <div
        className="rounded-[14px] p-4"
        style={{ background: 'white', border: '1px solid #F1F5F9' }}
      >
        <div className="text-[12px] font-bold text-gray-700 mb-2">Star Rating</div>
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n}>
              <Star
                size={22}
                fill={n <= (applicant.rating || 0) ? '#F59E0B' : 'none'}
                style={{ color: n <= (applicant.rating || 0) ? '#F59E0B' : '#E5E7EB' }}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
