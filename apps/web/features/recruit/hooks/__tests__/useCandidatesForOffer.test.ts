/**
 * PE-70 — Unit tests: useCandidatesForOffer
 *
 * Tests query enablement rules, tenantId guard, and correct API invocation.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import type { CandidatePickerItem } from '@payezy/contracts';
import { useCandidatesForOffer } from '../useCandidatesForOffer';

// ── vi.hoisted ─────────────────────────────────────────────────────────────────

const mockFetchCandidatesForOffer = vi.hoisted(() => vi.fn());

// ── Module mocks ───────────────────────────────────────────────────────────────

vi.mock('../../api/offers', () => ({
  fetchCandidatesForOffer: mockFetchCandidatesForOffer,
}));

vi.mock('../../stores/authStore', () => ({
  useAuthStore: vi.fn((selector: (s: { activeTenantId: string }) => unknown) =>
    selector({ activeTenantId: 'tenant-001' }),
  ),
}));

// ── Fixtures ───────────────────────────────────────────────────────────────────

const CANDIDATE: CandidatePickerItem = {
  applicationId: 'app-uuid-001',
  candidateId: 'cand-uuid-001',
  firstName: 'Jane',
  middleName: null,
  lastName: 'Smith',
  middleName: null,
  email: 'jane.smith@example.com',
  stage: 'OFFER',
  rightToWork: 'CONFIRMED',
};

// ── Helpers ────────────────────────────────────────────────────────────────────

function makeWrapper() {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children);
}

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('useCandidatesForOffer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchCandidatesForOffer.mockResolvedValue([CANDIDATE]);
  });

  it('fires the query even when search is an empty string', async () => {
    renderHook(() => useCandidatesForOffer(''), { wrapper: makeWrapper() });
    await waitFor(() => expect(mockFetchCandidatesForOffer).toHaveBeenCalledTimes(1));
  });

  it('does NOT pass search param to the API when search is empty', async () => {
    renderHook(() => useCandidatesForOffer(''), { wrapper: makeWrapper() });
    await waitFor(() => expect(mockFetchCandidatesForOffer).toHaveBeenCalledTimes(1));
    expect(mockFetchCandidatesForOffer).toHaveBeenCalledWith('tenant-001', { limit: 20 });
  });

  it('fires the query with a single character', async () => {
    renderHook(() => useCandidatesForOffer('j'), { wrapper: makeWrapper() });
    await waitFor(() => expect(mockFetchCandidatesForOffer).toHaveBeenCalledTimes(1));
  });

  it('calls fetchCandidatesForOffer with the correct tenantId and search params', async () => {
    renderHook(() => useCandidatesForOffer('jane'), { wrapper: makeWrapper() });
    await waitFor(() => expect(mockFetchCandidatesForOffer).toHaveBeenCalledTimes(1));
    expect(mockFetchCandidatesForOffer).toHaveBeenCalledWith('tenant-001', {
      search: 'jane',
      limit: 20,
    });
  });

  it('returns the candidates from the API response', async () => {
    const { result } = renderHook(() => useCandidatesForOffer('jane'), {
      wrapper: makeWrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual([CANDIDATE]);
  });

  it('does NOT fire when enabled is false, even with a long-enough search', async () => {
    renderHook(() => useCandidatesForOffer('jane', false), { wrapper: makeWrapper() });
    await new Promise((r) => setTimeout(r, 50));
    expect(mockFetchCandidatesForOffer).not.toHaveBeenCalled();
  });

  it('returns an error when the API rejects', async () => {
    mockFetchCandidatesForOffer.mockRejectedValueOnce(new Error('Network error'));
    const { result } = renderHook(() => useCandidatesForOffer('err'), {
      wrapper: makeWrapper(),
    });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(Error);
  });
});
