import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import { useSettingsLocations } from '../useSettingsLocations';
import { useAuthStore } from '../../stores/authStore';
import type { AuthState } from '../../stores/authStore';

const mockFetchSettingsLocations = vi.hoisted(() => vi.fn());

vi.mock('../../api/settings/locations', () => ({
  fetchSettingsLocations: mockFetchSettingsLocations,
}));

vi.mock('../../stores/authStore', () => ({
  useAuthStore: vi.fn((selector: (s: AuthState) => unknown) =>
    selector({ activeTenantId: 'tenant-001' } as AuthState),
  ),
}));

const LOCATION = {
  id: 'loc-1',
  name: 'London HQ',
  street: '1 Canada Square',
  city: 'London',
  postalCode: 'E14 5AB',
  country: 'United Kingdom',
  isActive: true,
  createdAt: '2026-01-01T00:00:00.000Z',
};

const PAGINATED = {
  data: [LOCATION],
  meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
};

function makeWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children);
}

describe('useSettingsLocations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchSettingsLocations.mockResolvedValue(PAGINATED);
  });

  it('calls fetchSettingsLocations with tenantId, status=active, page=1, limit=10 by default', async () => {
    renderHook(() => useSettingsLocations(), { wrapper: makeWrapper() });
    await waitFor(() => expect(mockFetchSettingsLocations).toHaveBeenCalledTimes(1));
    expect(mockFetchSettingsLocations).toHaveBeenCalledWith('tenant-001', 'active', 1, 10);
  });

  it('passes status=inactive when specified', async () => {
    renderHook(() => useSettingsLocations('inactive'), { wrapper: makeWrapper() });
    await waitFor(() => expect(mockFetchSettingsLocations).toHaveBeenCalledTimes(1));
    expect(mockFetchSettingsLocations).toHaveBeenCalledWith('tenant-001', 'inactive', 1, 10);
  });

  it('passes custom page and limit', async () => {
    renderHook(() => useSettingsLocations('active', 3, 20), { wrapper: makeWrapper() });
    await waitFor(() => expect(mockFetchSettingsLocations).toHaveBeenCalledTimes(1));
    expect(mockFetchSettingsLocations).toHaveBeenCalledWith('tenant-001', 'active', 3, 20);
  });

  it('returns paginated data on success', async () => {
    const { result } = renderHook(() => useSettingsLocations(), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.data).toHaveLength(1);
    expect(result.current.data?.data[0]?.name).toBe('London HQ');
    expect(result.current.data?.meta.total).toBe(1);
    expect(result.current.data?.meta.totalPages).toBe(1);
  });

  it('does not fetch when tenantId is null', async () => {
    vi.mocked(useAuthStore).mockImplementation(
      (selector) => selector({ activeTenantId: null } as AuthState),
    );
    const { result } = renderHook(() => useSettingsLocations(), { wrapper: makeWrapper() });
    await new Promise((r) => setTimeout(r, 50));
    expect(result.current.data).toBeUndefined();
    expect(mockFetchSettingsLocations).not.toHaveBeenCalled();
  });

  it('returns error state on API failure', async () => {
    mockFetchSettingsLocations.mockRejectedValueOnce(new Error('Network error'));
    const { result } = renderHook(() => useSettingsLocations(), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
