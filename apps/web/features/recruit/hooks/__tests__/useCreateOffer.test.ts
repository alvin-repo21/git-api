/**
 * PE-70 — Unit tests: useCreateOffer
 *
 * Tests:
 *   - startDate conversion from DD/MM/YYYY → YYYY-MM-DD before API call
 *   - onCleanSuccess called + queries invalidated when response has no warnings
 *   - onWarnings called (sheet stays open) when response includes warnings[]
 *   - mutation error propagates when API rejects
 *   - action: 'draft' and action: 'submit' both forwarded correctly
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import type { OfferLetterResponse } from '@payezy/contracts';
import { useCreateOffer } from '../useCreateOffer';
import type { CreateOfferFormValues } from '../../schemas/create-offer.schema';
import type { AuthState } from '../../stores/authStore';

// ── vi.hoisted ─────────────────────────────────────────────────────────────────

const mockCreateOffer = vi.hoisted(() => vi.fn());

// ── Module mocks ───────────────────────────────────────────────────────────────

vi.mock('../../api/offers', () => ({
  createOffer: mockCreateOffer,
}));

vi.mock('../../stores/authStore', () => ({
  useAuthStore: vi.fn((selector: (s: AuthState) => unknown) =>
    selector({ activeTenantId: 'tenant-001' } as AuthState),
  ),
}));

// ── Fixtures ───────────────────────────────────────────────────────────────────

const BASE_FORM_VALUES: CreateOfferFormValues = {
  applicationId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  jobTitleOffered: 'Senior HR Advisor',
  salary: '45000',
  currency: 'GBP',
  salaryPeriod: 'ANNUAL',
  employmentType: 'PERMANENT',
  offerType: 'FULL_TIME',
  startDate: '01/09/2027', // DD/MM/YYYY — must be in the future
  hoursPerWeek: 37.5,
  probationMonths: 3,
  noticeEmployer: '1 month',
  noticeEmployee: '1 month',
  annualLeaveDays: 28,
  employerPensionPct: 3,
  employeePensionPct: 5,
};

const OFFER_RESPONSE: OfferLetterResponse = {
  id: 'offer-uuid-001',
  applicationId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  branchId: 'branch-001',
  status: 'DRAFT',
  jobTitleOffered: 'Senior HR Advisor',
  salary: '45000',
  currency: 'GBP',
  startDate: '2027-09-01',
  startDateConfirmed: false,
  resendCount: 0,
  createdAt: '2026-04-17T00:00:00.000Z',
  updatedAt: '2026-04-17T00:00:00.000Z',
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

describe('useCreateOffer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCreateOffer.mockResolvedValue(OFFER_RESPONSE);
  });

  it('converts startDate from DD/MM/YYYY to YYYY-MM-DD before calling the API', async () => {
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useCreateOffer(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ values: BASE_FORM_VALUES, action: 'draft' });
    });

    expect(mockCreateOffer).toHaveBeenCalledTimes(1);
    const payload = mockCreateOffer.mock.calls[0]?.[1] as { startDate: string };
    expect(payload.startDate).toBe('2027-09-01');
  });

  it('passes action: "draft" through to the API payload', async () => {
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useCreateOffer(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ values: BASE_FORM_VALUES, action: 'draft' });
    });

    const payload = mockCreateOffer.mock.calls[0]?.[1] as { action: string };
    expect(payload.action).toBe('draft');
  });

  it('passes action: "submit" through to the API payload', async () => {
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useCreateOffer(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ values: BASE_FORM_VALUES, action: 'submit' });
    });

    const payload = mockCreateOffer.mock.calls[0]?.[1] as { action: string };
    expect(payload.action).toBe('submit');
  });

  it('calls onCleanSuccess when response has no warnings', async () => {
    const onCleanSuccess = vi.fn();
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useCreateOffer({ onCleanSuccess }), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ values: BASE_FORM_VALUES, action: 'draft' });
    });

    await waitFor(() => expect(onCleanSuccess).toHaveBeenCalledTimes(1));
  });

  it('does NOT call onCleanSuccess when response has warnings', async () => {
    const responseWithWarnings: OfferLetterResponse = {
      ...OFFER_RESPONSE,
      warnings: [{ code: 'BR_016_EMPLOYER_PENSION_BELOW_MIN', message: 'Employer pension below 3%' }],
    };
    mockCreateOffer.mockResolvedValueOnce(responseWithWarnings);

    const onCleanSuccess = vi.fn();
    const onWarnings = vi.fn();
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useCreateOffer({ onCleanSuccess, onWarnings }), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ values: BASE_FORM_VALUES, action: 'draft' });
    });

    await waitFor(() => expect(onWarnings).toHaveBeenCalledTimes(1));
    expect(onCleanSuccess).not.toHaveBeenCalled();
  });

  it('calls onWarnings with the full offer response when warnings are present', async () => {
    const responseWithWarnings: OfferLetterResponse = {
      ...OFFER_RESPONSE,
      warnings: [
        { code: 'BR_016_EMPLOYER_PENSION_BELOW_MIN', message: 'Employer pension below 3%' },
        { code: 'BR_013_RTW_NOT_CONFIRMED', message: 'RTW not confirmed' },
      ],
    };
    mockCreateOffer.mockResolvedValueOnce(responseWithWarnings);

    const onWarnings = vi.fn();
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useCreateOffer({ onWarnings }), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ values: BASE_FORM_VALUES, action: 'submit' });
    });

    await waitFor(() =>
      expect(onWarnings).toHaveBeenCalledWith(
        expect.objectContaining({ warnings: responseWithWarnings.warnings }),
      ),
    );
  });

  it('throws when no tenantId is available', async () => {
    // Override the authStore mock to return null tenantId for this test
    const { useAuthStore } = await import('../../stores/authStore');
    vi.mocked(useAuthStore).mockImplementation(
      (selector) => selector({ activeTenantId: null } as AuthState),
    );

    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useCreateOffer(), { wrapper });

    await expect(
      act(async () => {
        await result.current.mutateAsync({ values: BASE_FORM_VALUES, action: 'draft' });
      }),
    ).rejects.toThrow('No tenantId');

    // Restore
    vi.mocked(useAuthStore).mockImplementation(
      (selector) => selector({ activeTenantId: 'tenant-001' } as AuthState),
    );
  });

  it('propagates API errors to mutation.error', async () => {
    mockCreateOffer.mockRejectedValueOnce({ message: 'Internal Server Error', code: 'SERVER_ERROR' });

    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useCreateOffer(), { wrapper });

    await act(async () => {
      try {
        await result.current.mutateAsync({ values: BASE_FORM_VALUES, action: 'draft' });
      } catch {
        // expected
      }
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it('passes the correct tenantId as the first arg to createOffer', async () => {
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useCreateOffer(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ values: BASE_FORM_VALUES, action: 'draft' });
    });

    expect(mockCreateOffer).toHaveBeenCalledWith('tenant-001', expect.objectContaining({}));
  });
});
