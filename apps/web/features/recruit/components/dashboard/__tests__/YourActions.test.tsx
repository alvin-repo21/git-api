import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { DashboardActionItem } from '@payezy/contracts';
import YourActions from '../YourActions';

// ── Mocks ──────────────────────────────────────────────────────────────────
const pushMock = vi.fn();
const dismissMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
}));

vi.mock('../../../hooks/useDismissAction', () => ({
  useDismissAction: () => ({ mutate: dismissMock }),
}));

beforeEach(() => {
  pushMock.mockClear();
  dismissMock.mockClear();
});

// ── Fixtures ───────────────────────────────────────────────────────────────
const COUNT_ACTION: DashboardActionItem = {
  type: 'overdue_scorecards',
  count: 3,
  urgency: 'urgent',
  label: 'Submit 3 overdue scorecards',
  sub: 'Completed interviews without feedback',
};

const PE305_ACTION: DashboardActionItem = {
  type: 'TEMP_STAGE_2_COMPLIANCE',
  count: 2,
  urgency: 'overdue',
  label: '2 Temp candidates ready for Stage 2 Compliance',
  sub: 'Move to Stage 2 Compliance before the 72h cutoff',
  items: [
    {
      applicationId: '00000000-0000-0000-0000-000000000a01',
      candidateId: '00000000-0000-0000-0000-000000000c01',
      candidateName: 'Jane Smith',
      ageInStageHours: 30,
      urgency: 'urgent',
    },
    {
      applicationId: '00000000-0000-0000-0000-000000000a02',
      candidateId: '00000000-0000-0000-0000-000000000c02',
      candidateName: 'John Doe',
      ageInStageHours: 80,
      urgency: 'overdue',
    },
  ],
};

// ── Tests ──────────────────────────────────────────────────────────────────
describe('YourActions — PE-305 per-candidate rendering', () => {
  it('renders the existing count-only rows untouched (regression)', () => {
    render(<YourActions actions={[COUNT_ACTION]} loading={false} />);
    expect(screen.getByText('Submit 3 overdue scorecards')).toBeTruthy();
    expect(screen.getByText('Completed interviews without feedback')).toBeTruthy();
    // Header badge counts the rendered rows (1 here).
    expect(screen.getAllByText('1').length).toBeGreaterThan(0);
  });

  it('renders one per-candidate row per item when items[] is present', () => {
    render(<YourActions actions={[PE305_ACTION]} loading={false} />);
    expect(screen.getByText('Jane Smith — Send to Stage 2 Compliance')).toBeTruthy();
    expect(screen.getByText('John Doe — Send to Stage 2 Compliance')).toBeTruthy();
    // Sub-text shows age-in-stage per row
    expect(screen.getByText('At DBS for 30h')).toBeTruthy();
    expect(screen.getByText('At DBS for 80h')).toBeTruthy();
  });

  it('per-row urgency: Urgent for urgent items, Overdue for ≥72h items', () => {
    render(<YourActions actions={[PE305_ACTION]} loading={false} />);
    // Each badge appears once for this fixture
    expect(screen.getByText('Urgent')).toBeTruthy();
    expect(screen.getByText('Overdue')).toBeTruthy();
  });

  it('clicking a row navigates to the candidate detail profile', () => {
    render(<YourActions actions={[PE305_ACTION]} loading={false} />);
    fireEvent.click(screen.getByText('Jane Smith — Send to Stage 2 Compliance'));
    expect(pushMock).toHaveBeenCalledWith(
      '/recruit/applicants/00000000-0000-0000-0000-000000000a01/profile',
    );
  });

  it('clicking the dismiss button calls the mutation and does NOT navigate', () => {
    render(<YourActions actions={[PE305_ACTION]} loading={false} />);
    const dismissButtons = screen.getAllByLabelText('Dismiss for 24 hours');
    expect(dismissButtons).toHaveLength(2);
    fireEvent.click(dismissButtons[0]!);
    expect(dismissMock).toHaveBeenCalledWith(
      {
        actionType: 'TEMP_STAGE_2_COMPLIANCE',
        targetId: '00000000-0000-0000-0000-000000000a01',
      },
      expect.objectContaining({ onError: expect.any(Function) }),
    );
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('dismissed row vanishes optimistically from the list', () => {
    render(<YourActions actions={[PE305_ACTION]} loading={false} />);
    expect(screen.getByText('Jane Smith — Send to Stage 2 Compliance')).toBeTruthy();
    const dismissButtons = screen.getAllByLabelText('Dismiss for 24 hours');
    fireEvent.click(dismissButtons[0]!);
    // Jane is gone; John still there.
    expect(screen.queryByText('Jane Smith — Send to Stage 2 Compliance')).toBeNull();
    expect(screen.getByText('John Doe — Send to Stage 2 Compliance')).toBeTruthy();
  });
});
