/**
 * recruitUIStore — Recruit module UI state
 *
 * View modes, active filters that are NOT in the URL (ephemeral preferences).
 * Filters that should survive a page refresh and be shareable use nuqs (URL state).
 * Filters that are pure in-session preferences live here.
 *
 * Usage:
 *   const { jobsViewMode, setJobsViewMode } = useRecruitUIStore()
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface RecruitUIState {
  // Jobs list — 'list' shows a table, 'card' shows grid cards
  jobsViewMode: 'list' | 'card';

  // Pipeline — 'kanban' shows columns, 'list' shows a flat table
  pipelineViewMode: 'kanban' | 'list';

  // Currently open slide-over panel (null = closed)
  activePanel: 'candidate-detail' | 'add-note' | 'schedule-interview' | null;
  activePanelEntityId: string | null;

  // Actions
  setJobsViewMode: (mode: RecruitUIState['jobsViewMode']) => void;
  setPipelineViewMode: (mode: RecruitUIState['pipelineViewMode']) => void;
  openPanel: (panel: RecruitUIState['activePanel'], entityId: string) => void;
  closePanel: () => void;
}

export const useRecruitUIStore = create<RecruitUIState>()(
  devtools(
    (set) => ({
      jobsViewMode: 'list',
      pipelineViewMode: 'kanban',
      activePanel: null,
      activePanelEntityId: null,

      setJobsViewMode: (mode) => set({ jobsViewMode: mode }, false, 'recruit/setJobsViewMode'),

      setPipelineViewMode: (mode) =>
        set({ pipelineViewMode: mode }, false, 'recruit/setPipelineViewMode'),

      openPanel: (panel, entityId) =>
        set({ activePanel: panel, activePanelEntityId: entityId }, false, 'recruit/openPanel'),

      closePanel: () =>
        set({ activePanel: null, activePanelEntityId: null }, false, 'recruit/closePanel'),
    }),
    { name: 'recruitUIStore' },
  ),
);
