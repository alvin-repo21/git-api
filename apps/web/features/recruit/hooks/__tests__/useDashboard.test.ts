import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';

import { useDashboard } from '../useDashboard';
import { useAuthStore } from '../../stores/authStore';
import { useDashboardViewStore } from '../../stores/dashboardViewStore';

const fetchMock = vi.fn();

vi.mock('../../api/dashboard', () => ({
  fetchDashboard: (...args: unknown[]) => fetchMock(...args),
}));

function wrapper() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client }, children);
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue({ greeting: { first_name: 'X', attention_count: 0 } });
  useDashboardViewStore.getState().reset();
  useAuthStore.setState({
    accessToken: 'mock',
    userId: 'user-1',
    activeTenantId: 'tenant-1',
    activeBranchId: 'branch-1',
    activeRole: { module: 'recruit', role: 'manager' },
    tenants: [],
    branches: [],
    moduleRoles: { recruit: 'manager' },
    isCompanyAdmin: false,
    email: null,
  });
});

describe('useDashboard queryKey variants', () => {
  it("scope='me' (default) — fetches with no scope/viewing opts in URL", async () => {
    renderHook(() => useDashboard(), { wrapper: wrapper() });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith('tenant-1', { scope: 'me' });
  });

  it('viewing a colleague — fetches with viewingUserId in opts', async () => {
    useDashboardViewStore.getState().setView('me', 'colleague-uuid', 'Alice');
    renderHook(() => useDashboard(), { wrapper: wrapper() });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith('tenant-1', {
      scope: 'me',
      viewingUserId: 'colleague-uuid',
    });
  });

  it("scope='team' — fetches with scope=team and no viewingUserId", async () => {
    useDashboardViewStore.getState().setView('team');
    renderHook(() => useDashboard(), { wrapper: wrapper() });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith('tenant-1', { scope: 'team' });
  });

  it('switching scope triggers a refetch (queryKey changes)', async () => {
    const { rerender } = renderHook(() => useDashboard(), { wrapper: wrapper() });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    useDashboardViewStore.getState().setView('team');
    rerender();

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const last = fetchMock.mock.calls.at(-1);
    expect(last).toEqual(['tenant-1', { scope: 'team' }]);
  });
});
