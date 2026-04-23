import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import type { OfferSummaryResponse } from '@payezy/contracts';
import { useOffers } from '../useOffers';

const mockFetchOffers = vi.hoisted(() => vi.fn());

vi.mock('../../api/offers', () => ({
  fetchOffers: mockFetchOffers,
}));

vi.mock('../../stores/authStore', () => ({
  useAuthStore: vi.fn((selector: (s: { activeTenantId: string }) => unknown) =>
    selector({ activeTenantId: 'tenant-001' }),
  ),
}));

const OFFER: OfferSummaryResponse = {
  id: 'offer-uuid-001',
  branchId: 'branch-uuid-001',
  status: 'SENT',
  candidateId: 'cand-uuid-001',
  candidateName: 'Jane Smith',
  applicationId: 'app-uuid-001',
  jobPostingId: 'job-uuid-001',
  jobTitle: 'Software Engineer',
  departmentId: null,
  location: 'London',
  workModel: 'HYBRID',
  salary: '60000',
  currency: 'GBP',
  salaryPeriod: 'ANNUAL',
  bonusAmount: null,
  bonusDescription: null,
  startDate: '2025-09-01',
  sentAt: '2025-08-01T10:00:00.000Z',
  respondedAt: null,
  expiresAt: '2025-08-15T10:00:00.000Z',
  daysUntilExpiry: 14,
  isExpiringSoon: false,
  createdAt: '2025-07-28T10:00:00.000Z',
  createdBy: 'user-uuid-001',
  createdByName: 'Admin User',
};

const PAGINATED_RESPONSE = {
  data: [OFFER],
  total: 1,
  page: 1,
  pageSize: 100,
  totalPages: 1,
};

function makeWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children);
}

describe('useOffers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchOffers.mockResolvedValue(PAGINATED_RESPONSE);
  });

  it('calls fetchOffers with tenantId when no filters are provided', async () => {
    renderHook(() => useOffers(), { wrapper: makeWrapper() });
    await waitFor(() => expect(mockFetchOffers).toHaveBeenCalledTimes(1));
    expect(mockFetchOffers).toHaveBeenCalledWith('tenant-001', {});
  });

  it('passes status filter to fetchOffers', async () => {
    renderHook(() => useOffers({ status: 'SENT' }), { wrapper: makeWrapper() });
    await waitFor(() => expect(mockFetchOffers).toHaveBeenCalledTimes(1));
    expect(mockFetchOffers).toHaveBeenCalledWith('tenant-001', { status: 'SENT' });
  });

  it('passes search filter to fetchOffers', async () => {
    renderHook(() => useOffers({ search: 'jane' }), { wrapper: makeWrapper() });
    await waitFor(() => expect(mockFetchOffers).toHaveBeenCalledTimes(1));
    expect(mockFetchOffers).toHaveBeenCalledWith('tenant-001', { search: 'jane' });
  });

  it('passes combined filters to fetchOffers', async () => {
    renderHook(() => useOffers({ status: 'DRAFT', search: 'smith', page: 2 }), {
      wrapper: makeWrapper(),
    });
    await waitFor(() => expect(mockFetchOffers).toHaveBeenCalledTimes(1));
    expect(mockFetchOffers).toHaveBeenCalledWith('tenant-001', {
      status: 'DRAFT',
      search: 'smith',
      page: 2,
    });
  });

  it('returns paginated offer data', async () => {
    const { result } = renderHook(() => useOffers(), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.data).toHaveLength(1);
    expect(result.current.data?.data[0]?.candidateName).toBe('Jane Smith');
  });

  it('returns error when API rejects', async () => {
    mockFetchOffers.mockRejectedValueOnce(new Error('Network error'));
    const { result } = renderHook(() => useOffers(), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(Error);
  });
});

describe('useOffers — no tenantId', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not fire when tenantId is null', async () => {
    vi.doMock('../../stores/authStore', () => ({
      useAuthStore: vi.fn((selector: (s: { activeTenantId: null }) => unknown) =>
        selector({ activeTenantId: null }),
      ),
    }));
    await new Promise((r) => setTimeout(r, 50));
    expect(mockFetchOffers).not.toHaveBeenCalled();
  });
});
