import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import { useDisqualify } from '../useDisqualify';
import type { AuthState } from '../../stores/authStore';
import type { ApplicantDetailResponse } from '@payezy/contracts';

// ── vi.hoisted ──────────────────────────────────────────────────────────────

const mockDisqualifyCandidate = vi.hoisted(() => vi.fn());
const mockAddToast = vi.hoisted(() => vi.fn());

// ── Module mocks ─────────────────────────────────────────────────────────────

vi.mock('../../api/candidates', () => ({
  disqualifyCandidate: mockDisqualifyCandidate,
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

// ── Helpers ──────────────────────────────────────────────────────────────────

const DISQUALIFY_INPUT = {
  candidateId: 'cand-uuid-001',
  payload: {
    applicationId: 'app-uuid-001',
    reason: 'UNDERQUALIFIED' as const,
    sendRejectionEmail: false,
  },
};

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

function seedApplicantDetailCache(qc: QueryClient, applicationId: string) {
  qc.setQueryData<ApplicantDetailResponse>(
    ['applicant-detail', 'tenant-001', applicationId],
    {
      candidate: {
        id: 'cand-uuid-001',
        branchId: 'branch-001',
        firstName: 'Jane',
        lastName: 'Doe',
        middleName: null,
        email: 'jane@example.com',
        source: 'DIRECT',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      application: {
        id: applicationId,
        jobPostingId: 'job-001',
        jobTitle: 'Engineer',
        status: 'SCREENING',
        source: 'DIRECT',
        appliedAt: '2026-01-01T00:00:00.000Z',
        daysInPipeline: 3,
        currentStageEnteredAt: '2026-01-01T00:00:00.000Z',
      },
      timeline: [],
      hasMoreActivities: false,
      communications: [],
      interviews: [],
      scorecards: [],
    },
  );
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('useDisqualify', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDisqualifyCandidate.mockResolvedValue(undefined);
  });

  it('invalidates applicant-detail query with tenantId and applicationId on success', async () => {
    const { qc, wrapper } = makeWrapper();
    const invalidate = vi.spyOn(qc, 'invalidateQueries');
    const { result } = renderHook(() => useDisqualify(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync(DISQUALIFY_INPUT);
    });

    await waitFor(() =>
      expect(invalidate).toHaveBeenCalledWith({
        queryKey: ['applicant-detail', 'tenant-001', 'app-uuid-001'],
      }),
    );
  });

  it('also invalidates job-applicants and applicants queries on success', async () => {
    const { qc, wrapper } = makeWrapper();
    const invalidate = vi.spyOn(qc, 'invalidateQueries');
    const { result } = renderHook(() => useDisqualify(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync(DISQUALIFY_INPUT);
    });

    await waitFor(() => expect(invalidate).toHaveBeenCalledTimes(3));
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['job-applicants'] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['applicants'] });
  });

  it('optimistically patches application.status to REJECTED in cached applicant-detail', async () => {
    const { qc, wrapper } = makeWrapper();
    seedApplicantDetailCache(qc, 'app-uuid-001');
    const { result } = renderHook(() => useDisqualify(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync(DISQUALIFY_INPUT);
    });

    const cached = qc.getQueryData<ApplicantDetailResponse>([
      'applicant-detail',
      'tenant-001',
      'app-uuid-001',
    ]);
    expect(cached?.application.status).toBe('REJECTED');
  });

  it('shows success toast on success', async () => {
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useDisqualify(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync(DISQUALIFY_INPUT);
    });

    await waitFor(() =>
      expect(mockAddToast).toHaveBeenCalledWith({
        type: 'success',
        title: 'Candidate disqualified',
      }),
    );
  });

  it('shows error toast on API failure', async () => {
    mockDisqualifyCandidate.mockRejectedValueOnce(new Error('403 Forbidden'));
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useDisqualify(), { wrapper });

    await act(async () => {
      try { await result.current.mutateAsync(DISQUALIFY_INPUT); } catch { /* expected */ }
    });

    await waitFor(() =>
      expect(mockAddToast).toHaveBeenCalledWith({
        type: 'error',
        title: 'Cannot disqualify a withdrawn application without admin rights',
      }),
    );
  });
});
