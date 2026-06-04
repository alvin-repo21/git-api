import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import { useMoveStage } from '../useMoveStage';
import type { AuthState } from '../../stores/authStore';
import type { ApplicantDetailResponse } from '@payezy/contracts';

// ── vi.hoisted ──────────────────────────────────────────────────────────────

const mockMoveCandidateToStage = vi.hoisted(() => vi.fn());
const mockAddToast = vi.hoisted(() => vi.fn());

// ── Module mocks ─────────────────────────────────────────────────────────────

vi.mock('../../api/candidates', () => ({
  moveCandidateToStage: mockMoveCandidateToStage,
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

const MOVE_INPUT = {
  candidateId: 'cand-uuid-001',
  applicationId: 'app-uuid-001',
  stage: 'screening',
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
        status: 'APPLIED',
        source: 'DIRECT',
        appliedAt: '2026-01-01T00:00:00.000Z',
        daysInPipeline: 1,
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

describe('useMoveStage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockMoveCandidateToStage.mockResolvedValue(undefined);
  });

  it('invalidates applicant-detail query with tenantId and applicationId on success', async () => {
    const { qc, wrapper } = makeWrapper();
    const invalidate = vi.spyOn(qc, 'invalidateQueries');
    const { result } = renderHook(() => useMoveStage(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync(MOVE_INPUT);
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
    const { result } = renderHook(() => useMoveStage(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync(MOVE_INPUT);
    });

    await waitFor(() => expect(invalidate).toHaveBeenCalledTimes(3));
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['job-applicants'] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['applicants'] });
  });

  it('optimistically patches application.status in cached applicant-detail on success', async () => {
    const { qc, wrapper } = makeWrapper();
    seedApplicantDetailCache(qc, 'app-uuid-001');
    const { result } = renderHook(() => useMoveStage(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync(MOVE_INPUT);
    });

    const cached = qc.getQueryData<ApplicantDetailResponse>([
      'applicant-detail',
      'tenant-001',
      'app-uuid-001',
    ]);
    expect(cached?.application.status).toBe('SCREENING');
  });

  it('shows success toast with correct stage label on success', async () => {
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useMoveStage(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync(MOVE_INPUT);
    });

    await waitFor(() =>
      expect(mockAddToast).toHaveBeenCalledWith({
        type: 'success',
        title: 'Stage updated to Screening',
      }),
    );
  });

  it('shows error toast on API failure', async () => {
    mockMoveCandidateToStage.mockRejectedValueOnce({ message: 'Terminal state', statusCode: 403 });
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useMoveStage(), { wrapper });

    await act(async () => {
      try { await result.current.mutateAsync(MOVE_INPUT); } catch { /* expected */ }
    });

    await waitFor(() =>
      expect(mockAddToast).toHaveBeenCalledWith({
        type: 'error',
        title: 'Cannot move stage — application is in a terminal state',
      }),
    );
  });

  it('two consecutive stage changes each invalidate with the correct applicationId', async () => {
    const { qc, wrapper } = makeWrapper();
    const invalidate = vi.spyOn(qc, 'invalidateQueries');
    const { result } = renderHook(() => useMoveStage(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ ...MOVE_INPUT, applicationId: 'app-001', stage: 'screening' });
    });
    await act(async () => {
      await result.current.mutateAsync({ ...MOVE_INPUT, applicationId: 'app-002', stage: 'interview' });
    });

    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ['applicant-detail', 'tenant-001', 'app-001'],
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ['applicant-detail', 'tenant-001', 'app-002'],
    });
  });
});
