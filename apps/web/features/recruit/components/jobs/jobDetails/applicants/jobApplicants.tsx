'use client';

import { useState, useEffect } from 'react';
import ApplicantListPanel from './ApplicantListPanel';
import ApplicantPipelineBar from './ApplicantPipelineBar';
import ApplicantDetailPanel from './ApplicantDetailPanel';
import ApplicantOverviewSidebar from './ApplicantOverviewSidebar';

const DUMMY_APPLICANTS = [
  {
    id: 'app-1',
    first_name: 'Sarah',
    last_name: 'Mitchell',
    email: 'sarah.mitchell@example.com',
    phone: '07700 900 123',
    location: 'Manchester, UK',
    current_title: 'Senior Software Engineer',
    pipeline_stage: 'screening',
    source: 'linkedin',
    rating: 4,
    right_to_work: true,
    applied_at: '2026-03-10T09:15:00Z',
    cover_letter_text:
      'I am excited to apply for this role. With over 6 years of experience in full-stack development, I believe I would be a strong fit for your team.',
  },
  {
    id: 'app-2',
    first_name: 'James',
    last_name: 'Thornton',
    email: 'j.thornton@example.com',
    phone: '07700 900 456',
    location: 'London, UK',
    current_title: 'Product Manager',
    pipeline_stage: 'applied',
    source: 'indeed',
    rating: 3,
    right_to_work: true,
    applied_at: '2026-03-12T14:30:00Z',
    cover_letter_text: null,
  },
  {
    id: 'app-3',
    first_name: 'Priya',
    last_name: 'Sharma',
    email: 'priya.sharma@example.com',
    phone: '07700 900 789',
    location: 'Birmingham, UK',
    current_title: 'UX Designer',
    pipeline_stage: 'panel_interview',
    source: 'referral',
    rating: 5,
    right_to_work: true,
    applied_at: '2026-03-08T11:00:00Z',
    cover_letter_text:
      'Having worked on SaaS products for the past 4 years, I am confident my design experience aligns closely with your requirements.',
  },
  {
    id: 'app-4',
    first_name: 'Daniel',
    last_name: 'Okafor',
    email: 'd.okafor@example.com',
    phone: null,
    location: 'Leeds, UK',
    current_title: 'DevOps Engineer',
    pipeline_stage: 'offer',
    source: 'direct',
    rating: 4,
    right_to_work: true,
    applied_at: '2026-03-05T08:45:00Z',
    cover_letter_text: null,
  },
  {
    id: 'app-5',
    first_name: 'Emma',
    last_name: 'Clarke',
    email: 'emma.clarke@example.com',
    phone: '07700 900 321',
    location: 'Bristol, UK',
    current_title: 'Data Analyst',
    pipeline_stage: 'applied',
    source: 'cv_library',
    rating: 2,
    right_to_work: false,
    applied_at: '2026-03-14T16:20:00Z',
    cover_letter_text: null,
  },
  {
    id: 'app-6',
    first_name: 'Liam',
    last_name: 'Peterson',
    email: 'liam.p@example.com',
    phone: '07700 900 654',
    location: 'Edinburgh, UK',
    current_title: 'Backend Engineer',
    pipeline_stage: 'rejected',
    source: 'reed',
    rating: 2,
    right_to_work: true,
    applied_at: '2026-03-03T10:00:00Z',
    cover_letter_text: null,
  },
  {
    id: 'app-7',
    first_name: 'Tyler',
    last_name: 'Morris',
    email: 'tyler.morris@example.com',
    phone: '07700 900 654',
    location: 'Edinburgh, UK',
    current_title: 'Backend Engineer',
    pipeline_stage: 'Assessment',
    source: 'reed',
    rating: 2,
    right_to_work: true,
    applied_at: '2026-03-03T10:00:00Z',
    cover_letter_text: null,
  },
  {
    id: 'app-8',
    first_name: 'Chloe',
    last_name: 'Jackson',
    email: 'chloe.jackson@example.com',
    phone: '07700 900 654',
    location: 'Edinburgh, UK',
    current_title: 'Backend Engineer',
    pipeline_stage: 'screening',
    source: 'reed',
    rating: 2,
    right_to_work: true,
    applied_at: '2026-03-03T10:00:00Z',
    cover_letter_text: null,
  },
];

const DEFAULT_STAGES = [
  { id: 'applied', name: 'Applied', color: '#6366F1' },
  { id: 'screening', name: 'Screening', color: '#F59E0B' },
  { id: 'panel_interview', name: 'Panel Interview', color: '#3B82F6' },
  { id: 'stakeholder_review', name: 'Stakeholder Review', color: '#8B5CF6' },
  { id: 'reference_check', name: 'Reference Check', color: '#EC4899' },
  { id: 'offer', name: 'Offer', color: '#0EA5E9' },
  { id: 'hired', name: 'Hired', color: '#10B981' },
  { id: 'rejected', name: 'Rejected', color: '#EF4444' },
];

const FALLBACK_STAGE = 'applied';

export default function Page() {
  const [applicants, setApplicants] = useState<any[]>(DUMMY_APPLICANTS);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [stages] = useState(DEFAULT_STAGES);
  const [activeStage, setActiveStage] = useState('all');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [tagsByApplicant, setTagsByApplicant] = useState<Record<string, string[]>>({});
  const [commentsByApplicant, setCommentsByApplicant] = useState<Record<string, any[]>>({});

  // Derived
  const stageCounts: Record<string, number> = {};
  for (const a of applicants) {
    const key = a.pipeline_stage || FALLBACK_STAGE;
    stageCounts[key] = (stageCounts[key] || 0) + 1;
  }

  const filtered =
    activeStage === 'all'
      ? applicants
      : applicants.filter((a) => (a.pipeline_stage || FALLBACK_STAGE) === activeStage);

  // Auto-select first visible applicant whenever the filtered list changes
  useEffect(() => {
    if (filtered.length === 0) {
      setSelectedId(null);
      return;
    }
    const stillVisible = filtered.some((a) => a.id === selectedId);
    if (!stillVisible) setSelectedId(filtered[0]?.id ?? null);
  }, [filtered]);

  const applicantDetail = applicants.find((a) => a.id === selectedId) ?? null;

  // Handlers
  function handleMoveStage(ids: string[], stage: string) {
    setApplicants((prev) =>
      prev.map((a) => (ids.includes(a.id) ? { ...a, pipeline_stage: stage } : a)),
    );
    setCheckedIds([]);
  }

  function handleTagsChange(id: string, newTags: string[]) {
    setTagsByApplicant((prev) => ({ ...prev, [id]: newTags }));
  }

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 300px)', minHeight: 520 }}>
      <ApplicantPipelineBar
        stages={stages}
        counts={stageCounts}
        activeStage={activeStage}
        onSelect={(stage: string) => {
          setActiveStage(stage);
          setCheckedIds([]);
        }}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Left: applicant list */}
        <div style={{ width: 280, flexShrink: 0 }}>
          <ApplicantListPanel
            applicants={filtered}
            tagsByApplicant={tagsByApplicant}
            selectedId={selectedId}
            checkedIds={checkedIds}
            onSelect={setSelectedId}
            onCheck={(id: string) =>
              setCheckedIds((prev) =>
                prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
              )
            }
            stages={stages}
            onMoveStage={handleMoveStage}
          />
        </div>

        {/* Center: detail panel or empty state */}
        <div className="flex-1 overflow-hidden">
          {applicantDetail ? (
            <ApplicantDetailPanel
              applicant={applicantDetail}
              tags={tagsByApplicant[selectedId!] || []}
              onTagsChange={(newTags: string[]) =>
                selectedId && handleTagsChange(selectedId, newTags)
              }
              stages={stages}
              onMoveStage={handleMoveStage}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-slate-400 text-sm">
              {checkedIds.length > 0
                ? `${checkedIds.length} applicant${checkedIds.length > 1 ? 's' : ''} selected`
                : 'Select an applicant to view details'}
            </div>
          )}
        </div>

        {/* Right: overview sidebar */}
        <ApplicantOverviewSidebar
          applicant={applicantDetail}
          comments={selectedId ? commentsByApplicant[selectedId] || [] : []}
        />
      </div>
    </div>
  );
}
