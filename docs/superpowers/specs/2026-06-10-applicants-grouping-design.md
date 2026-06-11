# PE-334 — Applicants List: Candidate Grouping Design

**Date:** 2026-06-10
**Ticket:** PE-334
**Status:** Approved

---

## Summary

Candidates with more than one application currently appear as duplicate flat rows in the Applicants list. This change groups all applications for the same candidate under a single accordion row. Candidates with only one application continue to render as they do today — no visual change.

---

## Scope

Frontend only. No backend or API changes. The existing flat `ApplicantListItem[]` response is transformed client-side.

---

## Architecture

### 1. New Type — `GroupedApplicantRow`

Location: `apps/web/features/recruit/types/index.ts`

```ts
export type GroupedApplicantRow =
  | { type: 'single'; application: ApplicantListItem }
  | {
      type: 'grouped';
      candidateId: string;
      candidate: ApplicantListItem; // first application, used for avatar/name/title
      applications: ApplicantListItem[]; // all applications for this candidate
    };
```

Single-application candidates use the `single` variant and render exactly as today. Multi-application candidates use the `grouped` variant.

---

### 2. New Hook — `useGroupedApplicants`

Location: `apps/web/features/recruit/hooks/useGroupedApplicants.ts`

**Signature:**
```ts
function useGroupedApplicants(applicants: ApplicantListItem[]): GroupedApplicantRow[]
```

**Behaviour:**
- Wraps the transform in `useMemo` keyed on `applicants`.
- Iterates the flat list in order, collecting applications by `candidateId` using a `Map<string, ApplicantListItem[]>`.
- Preserves the original sort order (first-seen candidateId determines position).
- Returns a `GroupedApplicantRow[]` where each candidateId appears exactly once.
- A candidateId with 1 application → `{ type: 'single', application }`.
- A candidateId with 2+ applications → `{ type: 'grouped', candidateId, candidate: applications[0], applications }`.

No side effects. Pure derivation from input.

---

### 3. Updated — `ApplicantsListView`

Location: `apps/web/features/recruit/components/applicants/ApplicantsListView.tsx`

**Changes:**
- Call `useGroupedApplicants(applicants)` at the top of the component.
- Add `const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())`.
- Add `toggleExpanded(candidateId: string)` — creates a new Set with the id toggled.
- Map over `GroupedApplicantRow[]` instead of the raw flat list:
  - `type === 'single'` → render existing `<ApplicantRow>` unchanged.
  - `type === 'grouped'` → render `<GroupedApplicantHeader>` + (if expanded) one `<ApplicationSubRow>` per application.
- No changes to columns, colgroup widths, pagination, filters, or any other existing logic.

---

### 4. New Subcomponent — `GroupedApplicantHeader`

Location: `apps/web/features/recruit/components/applicants/GroupedApplicantHeader.tsx`

Renders a `<tr>` for the accordion header of a grouped candidate.

**Props:**
```ts
interface GroupedApplicantHeaderProps {
  candidate: ApplicantListItem;
  count: number;
  isExpanded: boolean;
  onToggle: () => void;
}
```

**Layout (matches screenshot exactly):**
- Col 1 (22%): Gradient avatar + full name (bold) + title below name
- Col 2–3 (49%): empty
- Col 4 (20%): `"{count} Applications"` badge (purple/muted pill) + chevron icon (ChevronUp when expanded, ChevronDown when collapsed) aligned right
- Col 5 (9%): empty

Clicking anywhere on the row calls `onToggle`. No navigation on click (unlike `ApplicantRow`).

---

### 5. New Subcomponent — `ApplicationSubRow`

Location: `apps/web/features/recruit/components/applicants/ApplicationSubRow.tsx`

Renders a `<tr>` for each application within an expanded group.

**Props:**
```ts
interface ApplicationSubRowProps {
  application: ApplicantListItem;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}
```

**Layout (matches screenshot exactly):**
- Col 1 (22%): indented bullet `•` + job title
- Col 2–3 (49%): empty
- Col 4 (20%): stage label · source · relative time (same format as existing `ApplicantRow`)
- Col 5 (9%): Edit / Delete actions (same as existing `ApplicantRow`, only Delete if stage = 'APPLIED')

Clicking the row navigates to `/recruit/applicants/{applicationId}` (same as existing row click behaviour).

---

## Expand / Collapse State

- `useState<Set<string>>` of expanded `candidateId`s, held in `ApplicantsListView`.
- All groups start collapsed.
- Toggling a header adds/removes the `candidateId` from the set.
- State is ephemeral — lost on page refresh. No URL persistence needed.

---

## Filter Interaction

Filters and search are applied by the existing `useApplicants()` hook / API query before the flat list reaches `ApplicantsListView`. The `useGroupedApplicants` hook re-groups whatever filtered list it receives. This satisfies the ticket requirement:

> "if a candidate has only one matching application after filtering, they appear as a single row"

Because the filtered API response may include only one of their applications, `useGroupedApplicants` will emit `{ type: 'single' }` for them automatically. No special filter-aware logic needed.

---

## What Does Not Change

- Existing `ApplicantRow` component — untouched.
- Column widths, colgroup, table structure.
- `ApplicantsFilterBar` — untouched.
- `ApplicantsPage` — untouched (grouping happens inside `ApplicantsListView`).
- `useApplicants` hook and API client — untouched.
- Pagination — untouched (still paginates by application count from the API).
- All nuqs URL state — untouched.

---

## Files Touched

| File | Change |
|------|--------|
| `apps/web/features/recruit/types/index.ts` | Add `GroupedApplicantRow` type |
| `apps/web/features/recruit/hooks/useGroupedApplicants.ts` | New hook |
| `apps/web/features/recruit/components/applicants/ApplicantsListView.tsx` | Call hook, add expand state, branch render |
| `apps/web/features/recruit/components/applicants/GroupedApplicantHeader.tsx` | New component |
| `apps/web/features/recruit/components/applicants/ApplicationSubRow.tsx` | New component |
