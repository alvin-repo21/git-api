import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import { useDeleteApplication } from '../useDeleteApplication';
import type { AuthState } from '../../stores/authStore';

// ── vi.hoisted ─────────────────────────────────────────────────────────────────

const mockDeleteApplication = vi.hoisted(() => vi.fn());
const mockAddToast = vi.hoisted(() => vi.fn());

// ── Module mocks ───────────────────────────────────────────────────────────────

vi.mock('../../api/applications', () => ({
  deleteApplication: mockDeleteApplication,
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

describe('useDeleteApplication', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDeleteApplication.mockResolvedValue(undefined);
  });

  it('calls deleteApplication with tenantId and applicationId', async () => {
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useDeleteApplication(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync('app-uuid-001');
    });

    expect(mockDeleteApplication).toHaveBeenCalledWith('tenant-001', 'app-uuid-001');
  });

  it('invalidates applicants and job-applicants with tenantId on success', async () => {
    const { qc, wrapper } = makeWrapper();
    const invalidate = vi.spyOn(qc, 'invalidateQueries');
    const { result } = renderHook(() => useDeleteApplication(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync('app-uuid-001');
    });

    await waitFor(() => expect(invalidate).toHaveBeenCalledTimes(2));
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['applicants', 'tenant-001'] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['job-applicants', 'tenant-001'] });
  });

  it('shows success toast on success', async () => {
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useDeleteApplication(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync('app-uuid-001');
    });

    await waitFor(() =>
      expect(mockAddToast).toHaveBeenCalledWith({ type: 'success', title: 'Removed from job' }),
    );
  });

  it('shows error toast with message on API failure', async () => {
    const apiError = Object.assign(new Error('Application is past APPLIED stage'), {
      statusCode: 422,
      code: 'APPLICATION_NOT_DELETABLE',
    });
    mockDeleteApplication.mockRejectedValueOnce(apiError);

    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useDeleteApplication(), { wrapper });

    await act(async () => {
      try { await result.current.mutateAsync('app-uuid-001'); } catch { /* expected */ }
    });

    await waitFor(() =>
      expect(mockAddToast).toHaveBeenCalledWith({
        type: 'error',
        title: 'Cannot remove this application',
        description: 'Application is past APPLIED stage',
      }),
    );
  });

  it('throws when tenantId is missing', async () => {
    const { useAuthStore } = await import('../../stores/authStore');
    vi.mocked(useAuthStore).mockImplementationOnce(
      (selector: (s: AuthState) => unknown) =>
        selector({ activeTenantId: null } as unknown as AuthState),
    );

    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useDeleteApplication(), { wrapper });

    await act(async () => {
      try { await result.current.mutateAsync('app-uuid-001'); } catch { /* expected */ }
    });

    expect(mockDeleteApplication).not.toHaveBeenCalled();
  });
});
