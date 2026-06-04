'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import ApplicantListPanel from './ApplicantListPanel';
import ApplicantPipelineBar from './ApplicantPipelineBar';
import ApplicantDetailPanel from './ApplicantDetailPanel';
import ApplicantOverviewSidebar from './ApplicantOverviewSidebar';
import AddApplicantSheet from '../../../applicants/AddApplicantSheet';
import { useJobApplicants } from '../../../../hooks/useJobApplicants';
import { useCandidate } from '../../../../hooks/useCandidate';
import type { ApiApplicantItem } from '../../../../api/jobs';

// PE-310 universal 12-stage pipeline (canonical order).
const STAGES = [
  { id: 'applied',            name: 'Applied',            color: '#6366F1' },
  { id: 'screening',          name: 'Screening',          color: '#6366F1' },
  { id: 'sent_to_client',     name: 'Sent to Client',     color: '#A78BFA' },
  { id: 'interview',          name: 'Interview',          color: '#0EA5E9' },
  { id: 'reference_check',    name: 'Reference Check',    color: '#F59E0B' },
  { id: 'training',           name: 'Training',           color: '#F59E0B' },
  { id: 'dbs',                name: 'DBS',                color: '#F59E0B' },
  { id: 'stage_2_compliance', name: 'Stage 2 Compliance', color: '#F59E0B' },
  { id: 'client_interview',   name: 'Client Interview',   color: '#0EA5E9' },
  { id: 'offer',              name: 'Offer',              color: '#22C55E' },
  { id: 'hired',              name: 'Hired',              color: '#22C55E' },
  { id: 'rejected',           name: 'Rejected',           color: '#EF4444' },
];

// Map API applicant to the shape expected by child components
function mapApplicant(a: ApiApplicantItem) {
  return {
    id: a.applicationId,
    first_name: a.firstName,
    middle_name: a.middleName ?? null,
    last_name: a.lastName,
    email: a.email,
    current_title: a.currentTitle,
    pipeline_stage: a.stage.toLowerCase(),
    source: a.source.toLowerCase(),
    applied_at: a.appliedAt,
    // Fields not returned by list API — default values
    phone: null,
    location: null,
    rating: 0,
    right_to_work: null,
    cover_letter_text: null,
  };
}

// Normalise API stage counts (APPLIED → applied) for the pipeline bar
function normaliseStageCounts(raw: Record<string, number>): Record<string, number> {
  const result: Record<string, number> = {};
  for (const [key, count] of Object.entries(raw)) {
    result[key.toLowerCase()] = count;
  }
  return result;
}

export default function JobApplicants() {
  const params = useParams();
  const jobId = (params['jobId'] ?? '') as string;

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleSearchChange(value: string) {
    setSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedSearch(value), 300);
  }

  const { data: envelope, isLoading, isError } = useJobApplicants(jobId, debouncedSearch);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeStage, setActiveStage] = useState('all');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [tagsByApplicant, setTagsByApplicant] = useState<Record<string, string[]>>({});
  const [commentsByApplicant] = useState<Record<string, any[]>>({});
  const [editSheetOpen, setEditSheetOpen] = useState(false);

  const apiApplicants = envelope?.data ?? [];
  const apiStageCounts = envelope?.stageCounts ?? {};

  // Map API items to local shape; merge any local stage overrides (optimistic moves)
  const [localOverrides, setLocalOverrides] = useState<Record<string, string>>({});

  const applicants = apiApplicants.map((a) => {
    const mapped = mapApplicant(a);
    const override = localOverrides[mapped.id];
    if (override) {
      mapped.pipeline_stage = override;
    }
    return mapped;
  });

  // Stage counts: use API counts as base, patch with local overrides
  const stageCounts = normaliseStageCounts(apiStageCounts);

  const filtered =
    activeStage === 'all' ? applicants : applicants.filter((a) => a.pipeline_stage === activeStage);

  // Auto-select first visible applicant when the list changes
  useEffect(() => {
    if (filtered.length === 0) {
      setSelectedId(null);
      return;
    }
    const stillVisible = filtered.some((a) => a.id === selectedId);
    if (!stillVisible) setSelectedId(filtered[0]?.id ?? null);
  }, [filtered.length, activeStage]);

  const selectedCandidateId =
    apiApplicants.find((a) => a.applicationId === selectedId)?.candidateId ?? null;
  const { data: candidateDetail } = useCandidate(selectedCandidateId);

  const applicantDetail = (() => {
    const base = applicants.find((a) => a.id === selectedId) ?? null;
    if (!base || !candidateDetail) return base;
    return {
      ...base,
      phone: candidateDetail.phone ?? null,
      location_city:
        [candidateDetail.town, candidateDetail.postcode].filter(Boolean).join(', ') || null,
      current_title: candidateDetail.currentTitle,
    };
  })();

  function handleMoveStage(ids: string[], stage: string) {
    setLocalOverrides((prev) => {
      const next = { ...prev };
      for (const id of ids) next[id] = stage;
      return next;
    });
    setCheckedIds([]);
  }

  function handleTagsChange(id: string, newTags: string[]) {
    setTagsByApplicant((prev) => ({ ...prev, [id]: newTags }));
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center" style={{ height: 'calc(100vh - 300px)' }}>
        <span className="text-sm text-slate-400">Loading applicants…</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center" style={{ height: 'calc(100vh - 300px)' }}>
        <span className="text-sm text-red-400">Failed to load applicants. Please refresh.</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 300px)', minHeight: 520 }}>
      <ApplicantPipelineBar
        stages={STAGES}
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
            stages={STAGES}
            onMoveStage={handleMoveStage}
            search={search}
            onSearchChange={handleSearchChange}
          />
        </div>

        {/* Center: detail panel or empty state */}
        <div className="flex-1 overflow-hidden">
          {applicantDetail ? (
            <ApplicantDetailPanel applicant={applicantDetail} onEdit={() => setEditSheetOpen(true)} />
          ) : (
            <div className="flex items-center justify-center h-full text-slate-400 text-sm">
              {checkedIds.length > 0
                ? `${checkedIds.length} applicant${checkedIds.length > 1 ? 's' : ''} selected`
                : applicants.length === 0
                  ? 'No applicants yet'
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

      <AddApplicantSheet
        open={editSheetOpen}
        onOpenChange={(o) => { if (!o) setEditSheetOpen(false); }}
        {...(selectedId !== null ? { applicantId: selectedId } : {})}
      />
    </div>
  );
}
