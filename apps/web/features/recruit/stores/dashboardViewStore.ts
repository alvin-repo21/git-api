/**
 * dashboardViewStore — PE-303 "Viewing as" picker state.
 *
 * Shared between Navbar (picker UI) and dashboard page (data fetch) so both
 * read from the same source without prop drilling.
 *
 * Only admin / manager roles see the picker (DASHBOARD_VIEW_TEAM permission).
 * Default is 'me' — existing behaviour for everyone else is unchanged.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface DashboardViewState {
  scope: 'me' | 'team';
  /** null when scope='me' (own data) or scope='team' (all members aggregate). */
  viewingUserId: string | null;
  /** Display name for the selected colleague; null when scope='me' or 'team'. */
  viewingUserName: string | null;
  /**
   * Set the active viewer.
   * - `setView('me')` → own data (default)
   * - `setView('me', userId, name)` → specific colleague's data
   * - `setView('team')` → aggregate across all active branch members
   */
  setView: (scope: 'me' | 'team', userId?: string, name?: string) => void;
  /** Reset to own data (used on logout / tenant switch). */
  reset: () => void;
}

export const useDashboardViewStore = create<DashboardViewState>()(
  devtools(
    (set) => ({
      scope: 'me',
      viewingUserId: null,
      viewingUserName: null,

      setView: (scope, userId, name) =>
        set(
          {
            scope,
            viewingUserId: scope === 'team' ? null : (userId ?? null),
            // null in 'team' mode — components derive the "All Team" label
            // from `scope === 'team'`, not from this field.
            viewingUserName: scope === 'team' ? null : (name ?? null),
          },
          false,
          'dashboardView/setView',
        ),

      reset: () =>
        set(
          { scope: 'me', viewingUserId: null, viewingUserName: null },
          false,
          'dashboardView/reset',
        ),
    }),
    { name: 'dashboardViewStore' },
  ),
);
