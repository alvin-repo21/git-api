import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import { useAddApplicant } from '../useAddApplicant';
import type { AddApplicantFormValues } from '../../schemas/add-applicant.schema';
import type { AuthState } from '../../stores/authStore';

// ── vi.hoisted ─────────────────────────────────────────────────────────────────

const mockLookupCandidatesByEmail = vi.hoisted(() => vi.fn());
const mockCreateCandidate = vi.hoisted(() => vi.fn());
const mockUploadCandidateCv = vi.hoisted(() => vi.fn());
const mockCreateApplication = vi.hoisted(() => vi.fn());
const mockAddCandidateTag = vi.hoisted(() => vi.fn());
const mockAddToast = vi.hoisted(() => vi.fn());

// ── Module mocks ───────────────────────────────────────────────────────────────

vi.mock('../../api/candidates', () => ({
  lookupCandidatesByEmail: mockLookupCandidatesByEmail,
  createCandidate: mockCreateCandidate,
  uploadCandidateCv: mockUploadCandidateCv,
}));

vi.mock('../../api/applications', () => ({
  createApplication: mockCreateApplication,
}));

vi.mock('../../api/applicants', () => ({
  addCandidateTag: mockAddCandidateTag,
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

const BASE_FORM_VALUES: AddApplicantFormValues = {
  firstName: 'Jane',
  lastName: 'Smith',
  email: 'jane.smith@example.com',
  phone: '',
  currentTitle: '',
  addressLine1: '10 Test Street',
  addressLine2: '',
  town: 'London',
  county: '',
  postcode: 'SW1A 1AA',
  employmentPreference: 'PERMANENT',
  jobPostingId: 'job-uuid-001',
  stage: 'APPLIED',
  tagIds: [],
  cv: undefined,
  gdprConsent: true as const,
  coverLetter: '',
  source: undefined,
  middleName: '',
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

describe('useAddApplicant', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLookupCandidatesByEmail.mockResolvedValue({ results: [] });
    mockCreateCandidate.mockResolvedValue({ id: 'new-candidate-id' });
    mockCreateApplication.mockResolvedValue({ id: 'app-uuid-001' });
    mockAddCandidateTag.mockResolvedValue(undefined);
  });

  describe('email dedup — existing candidate', () => {
    it('does NOT call createCandidate when lookup returns an exact email match', async () => {
      mockLookupCandidatesByEmail.mockResolvedValueOnce({
        results: [{ id: 'existing-id', email: 'jane.smith@example.com' }],
      });

      const { wrapper } = makeWrapper();
      const { result } = renderHook(() => useAddApplicant(), { wrapper });

      await act(async () => { await result.current.mutateAsync(BASE_FORM_VALUES); });

      expect(mockCreateCandidate).not.toHaveBeenCalled();
    });

    it('calls createApplication with the existing candidateId', async () => {
      mockLookupCandidatesByEmail.mockResolvedValueOnce({
        results: [{ id: 'existing-id', email: 'jane.smith@example.com' }],
      });

      const { wrapper } = makeWrapper();
      const { result } = renderHook(() => useAddApplicant(), { wrapper });

      await act(async () => { await result.current.mutateAsync(BASE_FORM_VALUES); });

      expect(mockCreateApplication).toHaveBeenCalledWith(
        'tenant-001',
        expect.objectContaining({ candidateId: 'existing-id' }),
      );
    });

    it('is case-insensitive when matching email', async () => {
      mockLookupCandidatesByEmail.mockResolvedValueOnce({
        results: [{ id: 'existing-id', email: 'Jane.Smith@Example.COM' }],
      });

      const { wrapper } = makeWrapper();
      const { result } = renderHook(() => useAddApplicant(), { wrapper });

      await act(async () => { await result.current.mutateAsync(BASE_FORM_VALUES); });

      expect(mockCreateCandidate).not.toHaveBeenCalled();
      expect(mockCreateApplication).toHaveBeenCalledWith(
        'tenant-001',
        expect.objectContaining({ candidateId: 'existing-id' }),
      );
    });
  });

  describe('email dedup — new candidate', () => {
    it('calls createCandidate when lookup returns no results', async () => {
      const { wrapper } = makeWrapper();
      const { result } = renderHook(() => useAddApplicant(), { wrapper });

      await act(async () => { await result.current.mutateAsync(BASE_FORM_VALUES); });

      expect(mockCreateCandidate).toHaveBeenCalledTimes(1);
    });

    it('calls createApplication with the new candidateId', async () => {
      const { wrapper } = makeWrapper();
      const { result } = renderHook(() => useAddApplicant(), { wrapper });

      await act(async () => { await result.current.mutateAsync(BASE_FORM_VALUES); });

      expect(mockCreateApplication).toHaveBeenCalledWith(
        'tenant-001',
        expect.objectContaining({ candidateId: 'new-candidate-id' }),
      );
    });
  });

  describe('CV upload failure (best-effort)', () => {
    it('shows CV error toast but still calls createApplication', async () => {
      mockUploadCandidateCv.mockRejectedValueOnce(new Error('S3 timeout'));
      const cvFile = new File(['cv content'], 'cv.pdf', { type: 'application/pdf' });
      const values = { ...BASE_FORM_VALUES, cv: cvFile };

      const { wrapper } = makeWrapper();
      const { result } = renderHook(() => useAddApplicant(), { wrapper });

      await act(async () => { await result.current.mutateAsync(values); });

      await waitFor(() =>
        expect(mockAddToast).toHaveBeenCalledWith(
          expect.objectContaining({ type: 'error', title: 'CV upload failed' }),
        ),
      );
      expect(mockCreateApplication).toHaveBeenCalledTimes(1);
    });
  });

  describe('onSuccess', () => {
    it('invalidates applicants and job-applicants with tenantId', async () => {
      const { qc, wrapper } = makeWrapper();
      const invalidate = vi.spyOn(qc, 'invalidateQueries');
      const { result } = renderHook(() => useAddApplicant(), { wrapper });

      await act(async () => { await result.current.mutateAsync(BASE_FORM_VALUES); });

      await waitFor(() => expect(invalidate).toHaveBeenCalledTimes(2));
      expect(invalidate).toHaveBeenCalledWith({ queryKey: ['applicants', 'tenant-001'] });
      expect(invalidate).toHaveBeenCalledWith({ queryKey: ['job-applicants', 'tenant-001'] });
    });

    it('shows success toast', async () => {
      const { wrapper } = makeWrapper();
      const { result } = renderHook(() => useAddApplicant(), { wrapper });

      await act(async () => { await result.current.mutateAsync(BASE_FORM_VALUES); });

      await waitFor(() =>
        expect(mockAddToast).toHaveBeenCalledWith({ type: 'success', title: 'Applicant added' }),
      );
    });
  });
});
