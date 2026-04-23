import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import type { OfferStatsResponse } from '@payezy/contracts';
import { useOfferStats } from '../useOfferStats';

const mockFetchOfferStats = vi.hoisted(() => vi.fn());

vi.mock('../../api/offers', () => ({
  fetchOfferStats: mockFetchOfferStats,
}));

vi.mock('../../stores/authStore', () => ({
  useAuthStore: vi.fn((selector: (s: { activeTenantId: string }) => unknown) =>
    selector({ activeTenantId: 'tenant-001' }),
  ),
}));

const STATS: OfferStatsResponse = {
  draft: 3,
  pendingApproval: 1,
  approved: 2,
  sent: 5,
  accepted: 4,
  declined: 1,
  expired: 0,
  withdrawn: 0,
  expiringWithin7Days: 2,
  acceptanceRatePct: 80,
};

function makeWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children);
}

describe('useOfferStats', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchOfferStats.mockResolvedValue(STATS);
  });

  it('calls fetchOfferStats with the tenantId', async () => {
    renderHook(() => useOfferStats(), { wrapper: makeWrapper() });
    await waitFor(() => expect(mockFetchOfferStats).toHaveBeenCalledTimes(1));
    expect(mockFetchOfferStats).toHaveBeenCalledWith('tenant-001');
  });

  it('returns the stats from the API response', async () => {
    const { result } = renderHook(() => useOfferStats(), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(STATS);
  });

  it('returns error when API rejects', async () => {
    mockFetchOfferStats.mockRejectedValueOnce(new Error('Server error'));
    const { result } = renderHook(() => useOfferStats(), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(Error);
  });
});
