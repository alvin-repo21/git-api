/**
 * uiStore — Global UI state
 *
 * Sidebar collapse state, active module, toast notification queue.
 * Nothing domain-specific lives here — see recruitUIStore for recruit filters.
 *
 * Usage:
 *   const { sidebarCollapsed, toggleSidebar } = useUiStore()
 */

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}

interface UiState {
  sidebarCollapsed: boolean;
  activeModule: 'recruit' | 'onboard' | 'rota' | 'hr' | 'payroll';
  toasts: Toast[];

  // Actions
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setActiveModule: (module: UiState['activeModule']) => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

export const useUiStore = create<UiState>()(
  devtools(
    persist(
      (set) => ({
        sidebarCollapsed: false,
        activeModule: 'recruit',
        toasts: [],

        toggleSidebar: () =>
          set(
            (state) => ({ sidebarCollapsed: !state.sidebarCollapsed }),
            false,
            'ui/toggleSidebar',
          ),

        setSidebarCollapsed: (collapsed) =>
          set({ sidebarCollapsed: collapsed }, false, 'ui/setSidebarCollapsed'),

        setActiveModule: (module) => set({ activeModule: module }, false, 'ui/setActiveModule'),

        addToast: (toast) =>
          set(
            (state) => ({
              toasts: [...state.toasts, { ...toast, id: crypto.randomUUID() }],
            }),
            false,
            'ui/addToast',
          ),

        removeToast: (id) =>
          set(
            (state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }),
            false,
            'ui/removeToast',
          ),
      }),
      {
        name: 'payezy-ui-store',
        // Only persist sidebar preference — not toasts
        partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed }),
      },
    ),
    { name: 'uiStore' },
  ),
);
