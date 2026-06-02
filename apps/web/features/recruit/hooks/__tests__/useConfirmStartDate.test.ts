/**
 * PE-306 — Unit tests: useConfirmStartDate
 *
 * Tests:
 *   - mutationFn calls confirmStartDate API with tenantId, offerId, and body
 *   - onSuccess invalidates ['offer', tenantId, offerId] query key
 *   - onSuccess invalidates ['dashboard'] query key
 *   - onSuccess fires success toast
 *   - onError fires error toast with the API error message
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import type { OfferLetterResponse } from '@payezy/contracts';
import { useConfirmStartDate } from '../useConfirmStartDate';
import type { AuthState } from '../../stores/authStore';

// ── vi.hoisted ─────────────────────────────────────────────────────────────────

const mockConfirmStartDate = vi.hoisted(() => vi.fn());
const mockAddToast = vi.hoisted(() => vi.fn());

// ── Module mocks ───────────────────────────────────────────────────────────────

vi.mock('../../api/offers', () => ({
  confirmStartDate: mockConfirmStartDate,
}));

vi.mock('../../stores/authStore', () => ({
  useAuthStore: vi.fn((selector: (s: AuthState) => unknown) =>
    selector({ activeTenantId: 'tenant-001' } as AuthState),
  ),
}));

vi.mock('../../stores/uiStore', () => ({
  useUiStore: vi.fn((selector: (s: { addToast: typeof mockAddToast }) => unknown) =>
    selector({ addToast: mockAddToast }),
  ),
}));

// ── Fixtures ───────────────────────────────────────────────────────────────────

const OFFER_ID = 'offer-uuid-306';

const OFFER_RESPONSE: OfferLetterResponse = {
  id: OFFER_ID,
  applicationId: 'app-uuid-001',
  branchId: 'branch-001',
  status: 'ACCEPTED',
  jobTitleOffered: 'Developer',
  salary: '60000',
  currency: 'GBP',
  startDate: '2026-09-01',
  startDateConfirmed: true,
  resendCount: 0,
  createdAt: '2026-06-01T00:00:00.000Z',
  updatedAt: '2026-06-02T00:00:00.000Z',
};

// ── Helpers ────────────────────────────────────────────────────────────────────

function makeWrapper() {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return {
    qc,
    wrapper: ({ children }: { children: React.ReactNode }) =>
      createElement(QueryClientProvider, { client: qc }, children),
  };
}

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('useConfirmStartDate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockConfirmStartDate.mockResolvedValue(OFFER_RESPONSE);
  });

  it('calls confirmStartDate API with tenantId, offerId, and body', async () => {
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useConfirmStartDate(OFFER_ID), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ startDate: '2026-09-01', confirmed: true });
    });

    expect(mockConfirmStartDate).toHaveBeenCalledTimes(1);
    expect(mockConfirmStartDate).toHaveBeenCalledWith(
      'tenant-001',
      OFFER_ID,
      { startDate: '2026-09-01', confirmed: true },
    );
  });

  it('invalidates the offer query key on success', async () => {
    const { qc, wrapper } = makeWrapper();
    const invalidateSpy = vi.spyOn(qc, 'invalidateQueries');
    const { result } = renderHook(() => useConfirmStartDate(OFFER_ID), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ confirmed: true });
    });

    expect(invalidateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ['offer', 'tenant-001', OFFER_ID] }),
    );
  });

  it('invalidates the dashboard query key on success', async () => {
    const { qc, wrapper } = makeWrapper();
    const invalidateSpy = vi.spyOn(qc, 'invalidateQueries');
    const { result } = renderHook(() => useConfirmStartDate(OFFER_ID), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ confirmed: true });
    });

    expect(invalidateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ['dashboard', 'tenant-001'] }),
    );
  });

  it('fires success toast on success', async () => {
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useConfirmStartDate(OFFER_ID), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ startDate: '2026-09-01', confirmed: true });
    });

    expect(mockAddToast).toHaveBeenCalledTimes(1);
    expect(mockAddToast).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'success' }),
    );
  });

  it('fires error toast when API rejects', async () => {
    mockConfirmStartDate.mockRejectedValueOnce(new Error('Server error'));
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useConfirmStartDate(OFFER_ID), { wrapper });

    await act(async () => {
      try {
        await result.current.mutateAsync({ confirmed: true });
      } catch {
        // expected rejection
      }
    });

    await waitFor(() => expect(mockAddToast).toHaveBeenCalledTimes(1));
    expect(mockAddToast).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'error', title: 'Server error' }),
    );
  });
});
