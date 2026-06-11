# PE-334 Applicants Grouping Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Group candidates with multiple applications under a single collapsible accordion row in the Applicants list; single-application candidates render exactly as today.

**Architecture:** Client-side only — the flat `ApplicantListItem[]` from the API is transformed by a `useGroupedApplicants` hook into a `GroupedApplicantRow[]` union type. `ApplicantsListView` consumes the grouped data and renders either the existing `ApplicantRow` (single) or a new `GroupedApplicantHeader` + `ApplicationSubRow` pair (grouped). Expand/collapse state lives in a local `Set<string>` keyed on `candidateId`.

**Tech Stack:** Next.js 15, React, TypeScript (strict), Tailwind CSS v4, lucide-react, date-fns.

---

## File Map

| File | Action |
|------|--------|
| `apps/web/features/recruit/types/index.ts` | Modify — add `GroupedApplicantRow` type |
| `apps/web/features/recruit/hooks/useGroupedApplicants.ts` | Create — grouping hook |
| `apps/web/features/recruit/components/applicants/GroupedApplicantHeader.tsx` | Create — accordion header row |
| `apps/web/features/recruit/components/applicants/ApplicationSubRow.tsx` | Create — expanded application row |
| `apps/web/features/recruit/components/applicants/ApplicantsListView.tsx` | Modify — wire up grouping + accordion |

---

## Task 1: Add `GroupedApplicantRow` type

**Files:**
- Modify: `apps/web/features/recruit/types/index.ts`

- [ ] **Step 1: Add the type at the bottom of `types/index.ts`**

  Append after the last export in the file (after `RefLocation`):

  ```ts
  // ── Applicants List Grouping ───────────────────────────────────────────────

  import type { ApplicantListItem } from '../api/applicants';

  export type GroupedApplicantRow =
    | { type: 'single'; application: ApplicantListItem }
    | {
        type: 'grouped';
        candidateId: string;
        candidate: ApplicantListItem;
        applications: ApplicantListItem[];
      };
  ```

- [ ] **Step 2: Verify types compile**

  Run from the monorepo root (`d:\payezy-ui`):
  ```bash
  pnpm --filter @payezy/web typecheck
  ```
  Expected: `Tasks: 1 successful` with no errors.

- [ ] **Step 3: Commit**

  ```bash
  git add apps/web/features/recruit/types/index.ts
  git commit -m "feat(recruit): add GroupedApplicantRow type for PE-334"
  ```

---

## Task 2: Create `useGroupedApplicants` hook

**Files:**
- Create: `apps/web/features/recruit/hooks/useGroupedApplicants.ts`

- [ ] **Step 1: Create the hook file**

  Create `apps/web/features/recruit/hooks/useGroupedApplicants.ts` with this exact content:

  ```ts
  import { useMemo } from 'react';
  import type { ApplicantListItem } from '../api/applicants';
  import type { GroupedApplicantRow } from '../types/index';

  export function useGroupedApplicants(applicants: ApplicantListItem[]): GroupedApplicantRow[] {
    return useMemo(() => {
      const map = new Map<string, ApplicantListItem[]>();
      for (const a of applicants) {
        const existing = map.get(a.candidateId);
        if (existing) {
          existing.push(a);
        } else {
          map.set(a.candidateId, [a]);
        }
      }

      return Array.from(map.entries()).map(([candidateId, apps]) => {
        if (apps.length === 1) {
          return { type: 'single' as const, application: apps[0]! };
        }
        return {
          type: 'grouped' as const,
          candidateId,
          candidate: apps[0]!,
          applications: apps,
        };
      });
    }, [applicants]);
  }
  ```

  **What it does:**
  - Iterates the flat list, bucketing each `ApplicantListItem` by `candidateId` in insertion order.
  - Candidates with 1 application → `{ type: 'single', application }`.
  - Candidates with 2+ applications → `{ type: 'grouped', candidateId, candidate: apps[0], applications: apps }`.
  - `apps[0]` is the first application in the API's sort order and is used for avatar/name/title in the header.

- [ ] **Step 2: Verify types compile**

  ```bash
  pnpm --filter @payezy/web typecheck
  ```
  Expected: no errors.

- [ ] **Step 3: Commit**

  ```bash
  git add apps/web/features/recruit/hooks/useGroupedApplicants.ts
  git commit -m "feat(recruit): add useGroupedApplicants hook for PE-334"
  ```

---

## Task 3: Create `GroupedApplicantHeader` component

**Files:**
- Create: `apps/web/features/recruit/components/applicants/GroupedApplicantHeader.tsx`

This component renders a `<tr>` that acts as the accordion header for a grouped candidate. It matches the screenshot exactly: avatar + name + title on the left, "N Applications" badge + chevron on the right.

- [ ] **Step 1: Create the component file**

  Create `apps/web/features/recruit/components/applicants/GroupedApplicantHeader.tsx`:

  ```tsx
  'use client';

  import { useState } from 'react';
  import { ChevronDown, ChevronUp } from 'lucide-react';
  import type { ApplicantListItem } from '../../api/applicants';
  import { candidateGradient } from '../../lib/format';

  interface GroupedApplicantHeaderProps {
    candidate: ApplicantListItem;
    count: number;
    isExpanded: boolean;
    onToggle: () => void;
  }

  function initials(firstName: string, lastName: string): string {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }

  export default function GroupedApplicantHeader({
    candidate,
    count,
    isExpanded,
    onToggle,
  }: GroupedApplicantHeaderProps) {
    const [hovered, setHovered] = useState(false);
    const fullName = [candidate.firstName, candidate.middleName, candidate.lastName]
      .filter(Boolean)
      .join(' ');
    const [g1, g2] = candidateGradient(fullName);

    return (
      <tr
        className="border-t border-gray-100 cursor-pointer"
        onClick={onToggle}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          background: hovered ? '#FAFAFA' : 'white',
          borderLeft: hovered ? '3px solid #BFDBFE' : '3px solid transparent',
          boxShadow: hovered ? '0 4px 20px rgba(0,0,0,0.08)' : 'none',
        }}
      >
        <td className="py-3 pl-4 pr-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-white text-[12px] font-black shrink-0"
              style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }}
            >
              {initials(candidate.firstName, candidate.lastName)}
            </div>
            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-foreground leading-tight truncate">
                {fullName}
              </p>
              {candidate.title && (
                <p className="text-[13px] text-foreground-muted mt-0.5 truncate">
                  {candidate.title}
                </p>
              )}
            </div>
          </div>
        </td>

        <td className="p-3" />
        <td className="p-3" />

        <td className="p-3">
          <div className="flex items-center justify-end gap-2">
            <span className="text-[13px] font-medium px-3 py-1 rounded-full bg-violet-50 text-violet-600">
              {count} Applications
            </span>
            {isExpanded ? (
              <ChevronUp size={16} className="text-gray-400 shrink-0" />
            ) : (
              <ChevronDown size={16} className="text-gray-400 shrink-0" />
            )}
          </div>
        </td>

        <td className="p-3" />
      </tr>
    );
  }
  ```

- [ ] **Step 2: Verify types compile**

  ```bash
  pnpm --filter @payezy/web typecheck
  ```
  Expected: no errors.

- [ ] **Step 3: Commit**

  ```bash
  git add apps/web/features/recruit/components/applicants/GroupedApplicantHeader.tsx
  git commit -m "feat(recruit): add GroupedApplicantHeader component for PE-334"
  ```

---

## Task 4: Create `ApplicationSubRow` component

**Files:**
- Create: `apps/web/features/recruit/components/applicants/ApplicationSubRow.tsx`

This component renders a `<tr>` for each application within an expanded group. It shows a bullet + job title on the left, and stage/source/time on the right — matching the screenshot exactly.

- [ ] **Step 1: Create the component file**

  Create `apps/web/features/recruit/components/applicants/ApplicationSubRow.tsx`:

  ```tsx
  'use client';

  import { useState } from 'react';
  import { Pencil, Trash2 } from 'lucide-react';
  import { formatDistanceToNow, parseISO, isValid } from 'date-fns';
  import { useRouter } from 'next/navigation';
  import type { ApplicantListItem } from '../../api/applicants';
  import { Button } from '@payezy/ui';

  const STAGE_STYLE: Record<string, { color: string; label: string }> = {
    APPLIED: { color: '#6366F1', label: 'New' },
    SCREENING: { color: '#6366F1', label: 'Screening' },
    SENT_TO_CLIENT: { color: '#A78BFA', label: 'Sent to Client' },
    INTERVIEW: { color: '#0EA5E9', label: 'Interview' },
    REFERENCE_CHECK: { color: '#F59E0B', label: 'Reference Check' },
    TRAINING: { color: '#F59E0B', label: 'Training' },
    DBS: { color: '#F59E0B', label: 'DBS' },
    STAGE_2_COMPLIANCE: { color: '#F59E0B', label: 'Stage 2 Compliance' },
    CLIENT_INTERVIEW: { color: '#0EA5E9', label: 'Client Interview' },
    OFFER: { color: '#22C55E', label: 'Offer' },
    HIRED: { color: '#22C55E', label: 'Hired' },
    REJECTED: { color: '#EF4444', label: 'Rejected' },
    WITHDRAWN: { color: '#64748B', label: 'Withdrawn' },
  };

  interface ApplicationSubRowProps {
    application: ApplicantListItem;
    onEdit: (applicant: ApplicantListItem) => void;
    onDelete: (applicationId: string) => void;
  }

  export default function ApplicationSubRow({
    application,
    onEdit,
    onDelete,
  }: ApplicationSubRowProps) {
    const router = useRouter();
    const [hovered, setHovered] = useState(false);

    const stageKey = application.stage ?? '';
    const stage = STAGE_STYLE[stageKey] ?? { color: '#6B7280', label: stageKey };

    const relTime = (() => {
      if (!application.appliedAt) return '';
      const d = parseISO(application.appliedAt);
      if (!isValid(d)) return '';
      return formatDistanceToNow(d, { addSuffix: true });
    })();

    return (
      <tr
        className="border-t border-gray-100 cursor-pointer"
        onClick={() => router.push(`/recruit/applicants/${application.applicationId}`)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          background: hovered ? '#FAFAFA' : '#FAFAFF',
          borderLeft: hovered ? '3px solid #BFDBFE' : '3px solid transparent',
        }}
      >
        <td className="py-2.5 pl-16 pr-3">
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-[16px] leading-none shrink-0">•</span>
            <p className="text-[14px] font-medium text-gray-700 leading-tight truncate">
              {application.jobTitle}
            </p>
          </div>
        </td>

        <td className="p-3" />
        <td className="p-3" />

        <td className="p-3">
          <p className="text-[14px] font-medium" style={{ color: stage.color }}>
            At {stage.label} stage
          </p>
          <p className="text-[13px] text-foreground-muted mt-0.5 truncate">
            {application.source ? `via ${application.source}` : ''}
            {application.source && relTime ? ' · ' : ''}
            {relTime}
          </p>
        </td>

        <td className="p-3">
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="ghost"
              title="Edit applicant"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(application);
              }}
              className="w-8.5 h-8.5 rounded-lg flex items-center justify-center transition-colors p-0 bg-gray-200 text-gray-500 hover:bg-gray-300"
            >
              <Pencil size={16} />
            </Button>
            {stageKey === 'APPLIED' && (
              <Button
                variant="danger"
                title="Remove from job"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(application.applicationId);
                }}
                className="w-8.5 h-8.5 rounded-lg flex items-center justify-center transition-colors p-0 bg-red-100 text-red-500 hover:bg-red-200"
              >
                <Trash2 size={16} />
              </Button>
            )}
          </div>
        </td>
      </tr>
    );
  }
  ```

- [ ] **Step 2: Verify types compile**

  ```bash
  pnpm --filter @payezy/web typecheck
  ```
  Expected: no errors.

- [ ] **Step 3: Commit**

  ```bash
  git add apps/web/features/recruit/components/applicants/ApplicationSubRow.tsx
  git commit -m "feat(recruit): add ApplicationSubRow component for PE-334"
  ```

---

## Task 5: Wire up grouping in `ApplicantsListView`

**Files:**
- Modify: `apps/web/features/recruit/components/applicants/ApplicantsListView.tsx`

This is the final wiring step. Replace the flat `applicants.map()` with a grouped render that branches on `row.type`.

- [ ] **Step 1: Update the imports at the top of `ApplicantsListView.tsx`**

  The current imports block (lines 1–13) is:
  ```tsx
  'use client';

  import { useState } from 'react';
  import { MapPin, Pencil, Star, Trash2 } from 'lucide-react';
  import { formatDistanceToNow, parseISO, isValid } from 'date-fns';
  import { useRouter } from 'next/navigation';

  import type { ApplicantListItem } from '../../api/applicants';
  import { candidateGradient } from '../../lib/format';

  import PaginatedFooter from '../shared/PaginatedFooter';
  import { Button } from '@payezy/ui';
  import EmploymentPreferenceBadge from './EmploymentPreferenceBadge';
  ```

  Replace with:
  ```tsx
  'use client';

  import { Fragment, useState } from 'react';
  import { MapPin, Pencil, Star, Trash2 } from 'lucide-react';
  import { formatDistanceToNow, parseISO, isValid } from 'date-fns';
  import { useRouter } from 'next/navigation';

  import type { ApplicantListItem } from '../../api/applicants';
  import { candidateGradient } from '../../lib/format';
  import { useGroupedApplicants } from '../../hooks/useGroupedApplicants';

  import PaginatedFooter from '../shared/PaginatedFooter';
  import { Button } from '@payezy/ui';
  import EmploymentPreferenceBadge from './EmploymentPreferenceBadge';
  import GroupedApplicantHeader from './GroupedApplicantHeader';
  import ApplicationSubRow from './ApplicationSubRow';
  ```

- [ ] **Step 2: Update the `ApplicantsListView` function body**

  The current function body (lines 55–107) is:
  ```tsx
  export default function ApplicantsListView({
    applicants,
    total,
    page,
    pageSize,
    totalPages,
    onPageChange,
    onEdit,
    onDelete,
  }: ApplicantsListViewProps) {
    return (
      <div>
        {applicants.length === 0 ? (
          <div className="flex items-center justify-center py-16 text-[14px] text-gray-400">
            No applicants found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-fixed">
              <colgroup>
                <col style={{ width: '22%' }} />
                <col style={{ width: '26%' }} />
                <col style={{ width: '23%' }} />
                <col style={{ width: '20%' }} />
                <col style={{ width: '9%' }} />
              </colgroup>
              <tbody>
                {applicants.map((a) => (
                  <ApplicantRow
                    key={a.applicationId}
                    applicant={a}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}

        <PaginatedFooter
          page={page}
          pageSize={pageSize}
          total={total}
          totalPages={totalPages}
          onPageChange={onPageChange}
          itemLabel="applicants"
          className="px-6 py-4"
          style={{ borderTop: '1px solid #F3F4F6' }}
        />
      </div>
    );
  }
  ```

  Replace with:
  ```tsx
  export default function ApplicantsListView({
    applicants,
    total,
    page,
    pageSize,
    totalPages,
    onPageChange,
    onEdit,
    onDelete,
  }: ApplicantsListViewProps) {
    const grouped = useGroupedApplicants(applicants);
    const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

    function toggleExpanded(candidateId: string) {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        if (next.has(candidateId)) {
          next.delete(candidateId);
        } else {
          next.add(candidateId);
        }
        return next;
      });
    }

    return (
      <div>
        {applicants.length === 0 ? (
          <div className="flex items-center justify-center py-16 text-[14px] text-gray-400">
            No applicants found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-fixed">
              <colgroup>
                <col style={{ width: '22%' }} />
                <col style={{ width: '26%' }} />
                <col style={{ width: '23%' }} />
                <col style={{ width: '20%' }} />
                <col style={{ width: '9%' }} />
              </colgroup>
              <tbody>
                {grouped.map((row) => {
                  if (row.type === 'single') {
                    return (
                      <ApplicantRow
                        key={row.application.applicationId}
                        applicant={row.application}
                        onEdit={onEdit}
                        onDelete={onDelete}
                      />
                    );
                  }

                  const isExpanded = expandedIds.has(row.candidateId);
                  return (
                    <Fragment key={row.candidateId}>
                      <GroupedApplicantHeader
                        candidate={row.candidate}
                        count={row.applications.length}
                        isExpanded={isExpanded}
                        onToggle={() => toggleExpanded(row.candidateId)}
                      />
                      {isExpanded &&
                        row.applications.map((app) => (
                          <ApplicationSubRow
                            key={app.applicationId}
                            application={app}
                            onEdit={onEdit}
                            onDelete={onDelete}
                          />
                        ))}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <PaginatedFooter
          page={page}
          pageSize={pageSize}
          total={total}
          totalPages={totalPages}
          onPageChange={onPageChange}
          itemLabel="applicants"
          className="px-6 py-4"
          style={{ borderTop: '1px solid #F3F4F6' }}
        />
      </div>
    );
  }
  ```

- [ ] **Step 3: Verify types compile**

  ```bash
  pnpm --filter @payezy/web typecheck
  ```
  Expected: no errors.

- [ ] **Step 4: Commit**

  ```bash
  git add apps/web/features/recruit/components/applicants/ApplicantsListView.tsx
  git commit -m "feat(recruit): wire accordion grouping into ApplicantsListView (PE-334)"
  ```

---

## Verification

- [ ] **Run the dev server and open the Applicants page**

  ```bash
  pnpm dev
  ```
  Open `http://localhost:3000/recruit/applicants`.

- [ ] **Check: single-application candidates render exactly as before** — no visual change.
- [ ] **Check: multi-application candidates show a grouped header row** with avatar, name, title, "N Applications" badge, and chevron.
- [ ] **Check: clicking the header expands the row** to show one sub-row per application (bullet + job title + stage + source · time).
- [ ] **Check: clicking the header again collapses the group.**
- [ ] **Check: clicking a sub-row navigates to `/recruit/applicants/{applicationId}`.**
- [ ] **Check: applying a filter that leaves a grouped candidate with only one matching application** causes that candidate to render as a normal single row (no badge, no chevron).
