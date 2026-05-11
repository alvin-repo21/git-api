'use client';

import { useState, useEffect, useCallback } from 'react';
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs';

import { useApplicants } from '../../hooks/useApplicants';
import { useDepartments } from '../../hooks/useRefData';
import { useJobs } from '../../hooks/useJobs';
import { useTags } from '../../hooks/useTags';

import ApplicantsHeader from './ApplicantsHeader';
import ApplicantsFilterBar, { FilterChip } from './ApplicantsFilterBar';
import ApplicantsListView from './ApplicantsListView';
import AddApplicantSheet from './AddApplicantSheet';

// ── Stage labels for filter chips ───────────────────────────────────────────

const STAGE_LABELS: Record<string, string> = {
  APPLIED: 'Applied',
  SCREENING: 'Screening',
  ASSESSMENT: 'Assessment',
  PANEL_INTERVIEW: 'Panel Interview',
  STAKEHOLDER_REVIEW: 'Stakeholder Review',
  REFERENCE_CHECK: 'Reference Check',
  OFFER: 'Offer',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
};

const SOURCE_LABELS: Record<string, string> = {
  DIRECT: 'Direct',
  LINKEDIN: 'LinkedIn',
  INDEED: 'Indeed',
  REFERRAL: 'Referral',
  AGENCY: 'Agency',
  OTHER: 'Other',
};

// ── Component ───────────────────────────────────────────────────────────────

export default function ApplicantsPage() {
  const [addCandidateOpen, setAddCandidateOpen] = useState(false);

  // URL state — persists across page refreshes
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useQueryState('search', parseAsString.withDefault(''));
  const [stage, setStage] = useQueryState('stage', parseAsString.withDefault(''));
  const [departmentId, setDepartmentId] = useQueryState('dept', parseAsString.withDefault(''));
  const [jobPostingId, setJobPostingId] = useQueryState('job', parseAsString.withDefault(''));
  const [sourceId, setSourceId] = useQueryState('source', parseAsString.withDefault(''));
  const [starred, setStarred] = useQueryState('starred', parseAsString.withDefault(''));
  const [sort, setSort] = useQueryState('sort', parseAsString.withDefault('newest'));
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1));

  // Tags — local state (multi-select, not in URL for simplicity)
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  // Sync search input from URL on mount
  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  // Data hooks
  const applicantsQuery = useApplicants({
    search: search || undefined,
    stage: stage || undefined,
    departmentId: departmentId || undefined,
    jobPostingId: jobPostingId || undefined,
    sourceId: sourceId || undefined,
    tagIds: selectedTagIds.length > 0 ? selectedTagIds : undefined,
    starred: starred === 'true' ? true : undefined,
    sort: sort || undefined,
    page,
    limit: 25,
  });

  const departmentsQuery = useDepartments();
  const jobsQuery = useJobs({ limit: 100 });
  const tagsQuery = useTags();

  // Derived
  const data = applicantsQuery.data;
  const applicants = data?.data ?? [];
  const total = data?.meta?.total ?? 0;
  const totalPages = data?.meta?.totalPages ?? 1;

  const departments = departmentsQuery.data ?? [];
  const jobs = jobsQuery.data?.data ?? [];
  const tags = tagsQuery.data ?? [];

  // Filter helpers
  const handleSearchSubmit = () => {
    void setSearch(searchInput || null);
    void setPage(1);
  };

  const handleStageChange = (value: string) => {
    void setStage(value === 'ALL' ? null : value);
    void setPage(1);
  };

  const handleDepartmentChange = (value: string) => {
    void setDepartmentId(value === 'ALL' ? null : value);
    void setPage(1);
  };

  const handleJobChange = (value: string) => {
    void setJobPostingId(value === 'ALL' ? null : value);
    void setPage(1);
  };

  const handleSourceChange = (value: string) => {
    void setSourceId(value === 'ALL' ? null : value);
    void setPage(1);
  };

  const handleTagToggle = useCallback(
    (tagId: string) => {
      setSelectedTagIds((prev) =>
        prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId],
      );
      void setPage(1);
    },
    [setPage],
  );

  const handleStarredToggle = () => {
    void setStarred(starred === 'true' ? null : 'true');
    void setPage(1);
  };

  const activeFilterCount =
    (stage ? 1 : 0) +
    (departmentId ? 1 : 0) +
    (jobPostingId ? 1 : 0) +
    (sourceId ? 1 : 0) +
    (selectedTagIds.length > 0 ? 1 : 0) +
    (starred === 'true' ? 1 : 0) +
    (search ? 1 : 0);

  const handleClearAll = () => {
    setSearchInput('');
    setSelectedTagIds([]);
    void setSearch(null);
    void setStage(null);
    void setDepartmentId(null);
    void setJobPostingId(null);
    void setSourceId(null);
    void setStarred(null);
    void setPage(1);
  };

  // Active filter chip data
  const chips: { key: string; label: string; onRemove: () => void }[] = [];
  if (stage)
    chips.push({
      key: 'stage',
      label: STAGE_LABELS[stage] ?? stage,
      onRemove: () => void setStage(null),
    });
  if (departmentId) {
    const dept = departments.find((d) => d.id === departmentId);
    chips.push({
      key: 'dept',
      label: dept?.name ?? 'Department',
      onRemove: () => void setDepartmentId(null),
    });
  }
  if (jobPostingId) {
    const job = jobs.find((j) => j.id === jobPostingId);
    chips.push({
      key: 'job',
      label: job?.title ?? 'Job',
      onRemove: () => void setJobPostingId(null),
    });
  }
  if (sourceId) {
    chips.push({
      key: 'source',
      label: SOURCE_LABELS[sourceId] ?? sourceId,
      onRemove: () => void setSourceId(null),
    });
  }
  if (selectedTagIds.length > 0) {
    const tagNames = selectedTagIds
      .map((id) => tags.find((t) => t.id === id)?.name)
      .filter(Boolean)
      .join(', ');
    chips.push({ key: 'tags', label: `Tags: ${tagNames}`, onRemove: () => setSelectedTagIds([]) });
  }
  if (starred === 'true')
    chips.push({ key: 'starred', label: 'Starred', onRemove: () => void setStarred(null) });

  // Loading / error
  if (applicantsQuery.isLoading) {
    return (
      <div className="space-y-6">
        <ApplicantsHeader totalCount={0} onAddCandidate={() => setAddCandidateOpen(true)} />
        <div className="flex items-center justify-center py-24 text-[14px] text-gray-400">
          Loading applicants...
        </div>
      </div>
    );
  }

  if (applicantsQuery.isError) {
    return (
      <div className="space-y-6">
        <ApplicantsHeader totalCount={0} onAddCandidate={() => setAddCandidateOpen(true)} />
        <div className="flex items-center justify-center py-24 text-[14px] text-red-500">
          Failed to load applicants. Please try again.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <AddApplicantSheet open={addCandidateOpen} onOpenChange={setAddCandidateOpen} />
      <ApplicantsHeader totalCount={total} onAddCandidate={() => setAddCandidateOpen(true)} />

      <ApplicantsFilterBar
        search={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={handleSearchSubmit}
        stage={stage || 'ALL'}
        onStageChange={handleStageChange}
        departmentId={departmentId || 'ALL'}
        onDepartmentChange={handleDepartmentChange}
        departments={departments}
        jobPostingId={jobPostingId || 'ALL'}
        onJobChange={handleJobChange}
        jobs={jobs}
        sourceId={sourceId || 'ALL'}
        onSourceChange={handleSourceChange}
        selectedTagIds={selectedTagIds}
        onTagToggle={handleTagToggle}
        tags={tags}
        starred={starred === 'true'}
        onStarredToggle={handleStarredToggle}
        activeFilterCount={activeFilterCount}
        onClearAll={handleClearAll}
      />

      {/* Active filter chips */}
      {chips.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          {chips.map((c) => (
            <FilterChip key={c.key} label={c.label} onRemove={c.onRemove} />
          ))}
        </div>
      )}

      <ApplicantsListView
        applicants={applicants}
        total={total}
        page={page}
        totalPages={totalPages}
        onPageChange={(p) => void setPage(p)}
        limit={25}
        sort={sort}
        onSortChange={(v) => {
          void setSort(v);
          void setPage(1);
        }}
      />
    </div>
  );
}
