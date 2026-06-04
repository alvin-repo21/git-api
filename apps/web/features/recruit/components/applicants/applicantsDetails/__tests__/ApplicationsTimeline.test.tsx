import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { UseQueryResult } from '@tanstack/react-query';
import type { ApplicantDetailResponse } from '@payezy/contracts';

import { ApplicationsTimeline } from '../Timeline/ApplicationsTimeline';
import {
  BASE_APPLICANT_DETAIL,
  MOCK_STAGE_CHANGE_ITEM,
  MOCK_ACTIVITY_ITEM,
} from '../../../../mocks/applicants.mock';

// ── Module mocks ────────────────────────────────────────────────────────────

const mockUseApplicantDetail = vi.hoisted(() => vi.fn());

vi.mock('../../../../hooks/useApplicantDetail', () => ({
  useApplicantDetail: mockUseApplicantDetail,
}));

vi.mock('lucide-react', () => ({
  UserPlus: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="icon-user-plus" {...props} />,
  ArrowRight: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="icon-arrow-right" {...props} />,
  Activity: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="icon-activity" {...props} />,
}));

// ── Helpers ─────────────────────────────────────────────────────────────────

type QueryResult = Pick<UseQueryResult<ApplicantDetailResponse>, 'data' | 'isLoading' | 'isError'>;

function mockQuery(overrides: Partial<QueryResult>) {
  mockUseApplicantDetail.mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: false,
    ...overrides,
  });
}

// ── Tests ────────────────────────────────────────────────────────────────────

describe('ApplicationsTimeline', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders skeleton pulse divs while loading', () => {
    mockQuery({ isLoading: true });
    render(<ApplicationsTimeline applicantId="app-001" />);
    const pulseEls = document.querySelectorAll('.animate-pulse');
    expect(pulseEls.length).toBeGreaterThan(0);
  });

  it('renders error message on query failure', () => {
    mockQuery({ isError: true });
    render(<ApplicationsTimeline applicantId="app-001" />);
    expect(screen.getByText('Failed to load timeline.')).toBeInTheDocument();
  });

  it('renders empty state when timeline has no entries and no appliedAt', () => {
    mockQuery({
      data: {
        ...BASE_APPLICANT_DETAIL,
        application: { ...BASE_APPLICANT_DETAIL.application, appliedAt: null },
        timeline: [],
      },
    });
    render(<ApplicationsTimeline applicantId="app-001" />);
    expect(screen.getByText('No timeline events yet.')).toBeInTheDocument();
  });

  it('renders stage_change item using description as title with ArrowRight icon', () => {
    mockQuery({
      data: {
        ...BASE_APPLICANT_DETAIL,
        application: { ...BASE_APPLICANT_DETAIL.application, appliedAt: null },
        timeline: [MOCK_STAGE_CHANGE_ITEM],
      },
    });
    render(<ApplicationsTimeline applicantId="app-001" />);
    expect(screen.getByText('Stage changed from start to Screening')).toBeInTheDocument();
    expect(screen.getByTestId('icon-arrow-right')).toBeInTheDocument();
  });

  it('renders activity item using description as title with Activity icon', () => {
    mockQuery({
      data: {
        ...BASE_APPLICANT_DETAIL,
        application: { ...BASE_APPLICANT_DETAIL.application, appliedAt: null },
        timeline: [MOCK_ACTIVITY_ITEM],
      },
    });
    render(<ApplicationsTimeline applicantId="app-001" />);
    expect(screen.getByText('CV uploaded by candidate')).toBeInTheDocument();
    expect(screen.getByTestId('icon-activity')).toBeInTheDocument();
  });

  it('shows truncation hint when hasMoreActivities is true', () => {
    mockQuery({
      data: {
        ...BASE_APPLICANT_DETAIL,
        timeline: [MOCK_STAGE_CHANGE_ITEM],
        hasMoreActivities: true,
      },
    });
    render(<ApplicationsTimeline applicantId="app-001" />);
    expect(screen.getByText('Showing the 50 most recent activities.')).toBeInTheDocument();
  });

  it('does not show truncation hint when hasMoreActivities is false', () => {
    mockQuery({
      data: { ...BASE_APPLICANT_DETAIL, hasMoreActivities: false },
    });
    render(<ApplicationsTimeline applicantId="app-001" />);
    expect(screen.queryByText('Showing the 50 most recent activities.')).not.toBeInTheDocument();
  });

  it('renders notes as description text when notes is present', () => {
    mockQuery({
      data: {
        ...BASE_APPLICANT_DETAIL,
        application: { ...BASE_APPLICANT_DETAIL.application, appliedAt: null },
        timeline: [{ ...MOCK_ACTIVITY_ITEM, notes: 'Candidate confirmed identity' }],
      },
    });
    render(<ApplicationsTimeline applicantId="app-001" />);
    expect(screen.getByText('Candidate confirmed identity')).toBeInTheDocument();
  });

  it('renders no description element when notes is null', () => {
    mockQuery({
      data: {
        ...BASE_APPLICANT_DETAIL,
        application: { ...BASE_APPLICANT_DETAIL.application, appliedAt: null },
        timeline: [{ ...MOCK_STAGE_CHANGE_ITEM, notes: null }],
      },
    });
    render(<ApplicationsTimeline applicantId="app-001" />);
    // title renders but no secondary description div
    expect(screen.getByText('Stage changed from start to Screening')).toBeInTheDocument();
    expect(screen.queryByRole('paragraph')).not.toBeInTheDocument();
  });
});
