import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';

import { useDashboardTeamMembersRef } from '../useDashboardTeamMembersRef';
import { useAuthStore } from '../../stores/authStore';

const fetchMock = vi.fn();
const canMock = vi.fn();

vi.mock('../../api/dashboard', () => ({
  fetchDashboardTeamMembersRef: (...args: unknown[]) => fetchMock(...args),
}));

// Mock useAbility so the test asserts on the hook's gating logic, not on
// whether the linked @payezy/contracts version happens to grant view_team to
// the manager role (varies by published contract version).
vi.mock('../useAbility', () => ({
  useAbility: () => ({ can: canMock }),
}));

function wrapper() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client }, children);
}

function setAuth(opts: {
  activeTenantId: string | null;
  role?: string;
  isCompanyAdmin?: boolean;
}) {
  // Push into the real store — useAbility reads from here.
  useAuthStore.setState({
    accessToken: 'mock',
    userId: 'user-1',
    activeTenantId: opts.activeTenantId,
    activeBranchId: 'branch-1',
    activeRole: opts.role ? { module: 'recruit', role: opts.role } : null,
    tenants: [],
    branches: [],
    moduleRoles: opts.role ? { recruit: opts.role } : {},
    isCompanyAdmin: opts.isCompanyAdmin ?? false,
    email: null,
  });
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue([]);
  canMock.mockReset();
});

describe('useDashboardTeamMembersRef', () => {
  it('does NOT fetch when ability.can(view_team, Dashboard) returns false', async () => {
    canMock.mockReturnValue(false);
    setAuth({ activeTenantId: 'tenant-1', role: 'recruiter' });
    renderHook(() => useDashboardTeamMembersRef(), { wrapper: wrapper() });

    await new Promise((r) => setTimeout(r, 50));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(canMock).toHaveBeenCalledWith('view_team', 'Dashboard');
  });

  it('does NOT fetch when tenantId is null (even if canViewTeam true)', async () => {
    canMock.mockReturnValue(true);
    setAuth({ activeTenantId: null, role: 'manager' });
    renderHook(() => useDashboardTeamMembersRef(), { wrapper: wrapper() });

    await new Promise((r) => setTimeout(r, 50));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('fetches when canViewTeam is true and tenantId is present', async () => {
    canMock.mockReturnValue(true);
    setAuth({ activeTenantId: 'tenant-1', role: 'manager' });
    renderHook(() => useDashboardTeamMembersRef(), { wrapper: wrapper() });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith('tenant-1');
  });
});
