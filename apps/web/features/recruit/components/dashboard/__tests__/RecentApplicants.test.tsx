import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { DashboardRecentApplicant } from '@payezy/contracts';
import RecentApplicants from '../RecentApplicants';

// ── Mocks ──────────────────────────────────────────────────────────────────
const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
}));

beforeEach(() => {
  pushMock.mockClear();
});

// ── Fixtures ───────────────────────────────────────────────────────────────
const APPLICANT: DashboardRecentApplicant = {
  id: '00000000-0000-0000-0000-0000000000c1', // candidate id
  applicationId: '00000000-0000-0000-0000-0000000000a1', // application id
  name: 'Jane Smith',
  role: 'Senior Engineer',
  source: 'DIRECT',
  stage: 'APPLIED',
  created_at: '2026-06-15T10:00:00.000Z',
};

// ── Tests ──────────────────────────────────────────────────────────────────
describe('RecentApplicants', () => {
  it('navigates to the profile using the applicationId, not the candidate id', () => {
    render(<RecentApplicants applicants={[APPLICANT]} loading={false} />);
    fireEvent.click(screen.getByText('Jane Smith'));
    expect(pushMock).toHaveBeenCalledWith(`/recruit/applicants/${APPLICANT.applicationId}`);
    expect(pushMock).not.toHaveBeenCalledWith(`/recruit/applicants/${APPLICANT.id}`);
  });
});
