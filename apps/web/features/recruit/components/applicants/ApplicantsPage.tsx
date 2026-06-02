'use client';

import { useState, useCallback } from 'react';
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs';

import { useApplicants } from '../../hooks/useApplicants';
import { useDepartments } from '../../hooks/useRefData';
import { useJobs } from '../../hooks/useJobs';
import { useTags } from '../../hooks/useTags';
import { useDeleteApplication } from '../../hooks/useDeleteApplication';
import type { ApplicantListItem } from '../../api/applicants';

import ApplicantsHeader from './ApplicantsHeader';
import ApplicantsFilterBar, { FilterChip } from './ApplicantsFilterBar';
import ApplicantsListView from './ApplicantsListView';
import AddApplicantSheet from './AddApplicantSheet';
import { ConfirmDialog } from '../jobs/ConfirmDialog';

// ── Stage labels for filter chips ───────────────────────────────────────────

// PE-310 universal 12-stage pipeline.
const STAGE_LABELS: Record<string, string> = {
  APPLIED: 'Applied',
  SCREENING: 'Screening',
  SENT_TO_CLIENT: 'Sent to Client',
  INTERVIEW: 'Interview',
  REFERENCE_CHECK: 'Reference Check',
  TRAINING: 'Training',
  DBS: 'DBS',
  STAGE_2_COMPLIANCE: 'Stage 2 Compliance',
  CLIENT_INTERVIEW: 'Client Interview',
  OFFER: 'Offer',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
};

const SOURCE_LABELS: Record<string, string> = {
  DIRECT: 'Direct',
  LINKEDIN: 'LinkedIn',
  INDEED: 'Indeed',
  REFERRAL: 'Referral',
  AGENCY: 'Agency',
  OTHER: 'Other',
};

const PAGE_SIZE = 10;

// ── Component ───────────────────────────────────────────────────────────────

export default function ApplicantsPage() {
  const [addCandidateOpen, setAddCandidateOpen] = useState(false);
  const [editingApplicant, setEditingApplicant] = useState<ApplicantListItem | null>(null);
  const [deletingApplicationId, setDeletingApplicationId] = useState<string | null>(null);
  const { mutate: deleteApplication, isPending: isDeleting } = useDeleteApplication();

  // URL state — persists across page refreshes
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

  // Data hooks
  const applicantsQuery = useApplicants({
    search: search && search.length >= 2 ? search : undefined,
    stage: stage || undefined,
    departmentId: departmentId || undefined,
    jobPostingId: jobPostingId || undefined,
    sourceId: sourceId || undefined,
    tagIds: selectedTagIds.length > 0 ? selectedTagIds : undefined,
    starred: starred === 'true' ? true : undefined,
    sort: sort || undefined,
    page,
    limit: PAGE_SIZE,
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

  const handleSearchChange = (value: string) => {
    void setSearch(value || null);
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

  return (
    <div className="space-y-4">
      <AddApplicantSheet
        open={addCandidateOpen || editingApplicant !== null}
        onOpenChange={(o) => {
          if (!o) { setAddCandidateOpen(false); setEditingApplicant(null); }
          else setAddCandidateOpen(true);
        }}
        {...(editingApplicant
          ? { applicantId: editingApplicant.applicationId }
          : {})}
      />
      <ConfirmDialog
        open={deletingApplicationId !== null}
        title="Remove from job?"
        description="The candidate record is preserved — only the link to this job is removed. This cannot be undone."
        confirmLabel="Remove"
        variant="danger"
        isPending={isDeleting}
        onConfirm={() => {
          if (deletingApplicationId) deleteApplication(deletingApplicationId, { onSuccess: () => setDeletingApplicationId(null), onError: () => setDeletingApplicationId(null) });
        }}
        onCancel={() => setDeletingApplicationId(null)}
      />
      <ApplicantsHeader totalCount={total} onAddCandidate={() => setAddCandidateOpen(true)} />
      <div
        className="bg-white rounded-2xl shadow-card overflow-hidden"
        style={{ border: '1px solid #F3F4F6' }}
      >
        <ApplicantsFilterBar
          total={total}
          sort={sort}
          onSortChange={(v) => {
            void setSort(v);
            void setPage(1);
          }}
          search={search}
          onSearchChange={handleSearchChange}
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

        {applicantsQuery.isLoading ? (
          <div className="flex items-center justify-center py-24 text-[14px] text-gray-400">
            Loading applicants...
          </div>
        ) : applicantsQuery.isError ? (
          <div className="flex items-center justify-center py-24 text-[14px] text-red-500">
            Failed to load applicants. Please try again.
          </div>
        ) : (
          <ApplicantsListView
            applicants={applicants}
            total={total}
            page={page}
            pageSize={PAGE_SIZE}
            totalPages={totalPages}
            onPageChange={(p) => void setPage(p)}
            onEdit={(a) => setEditingApplicant(a)}
            onDelete={(applicationId) => setDeletingApplicationId(applicationId)}
          />
        )}
      </div>
    </div>
  );
}
