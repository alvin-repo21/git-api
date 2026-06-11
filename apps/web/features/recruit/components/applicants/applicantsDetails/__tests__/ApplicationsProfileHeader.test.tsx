/**
 * PE-300 — Unit tests: ApplicationsProfileHeader address display
 *
 * Covers all permutations of structured address fields:
 *  - Full address (all 5 fields)
 *  - Partial address (omits empty fields)
 *  - Postcode only
 *  - No address (row hidden)
 *  - Long address >120 chars (truncated + title attr)
 *  - Long address ≤120 chars (no truncation)
 *  - Address without postcode (plain MapPin, no Maps link)
 */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import ApplicationsProfileHeader from '../ApplicationsProfileHeader';

// ── Module mocks ──────────────────────────────────────────────────────────

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('lucide-react', () => ({
  MapPin: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="icon-map-pin" {...props} />,
  Mail: () => <svg data-testid="icon-mail" />,
  Phone: () => <svg data-testid="icon-phone" />,
  Star: () => <svg data-testid="icon-star" />,
}));

vi.mock('../applicantUtils', () => ({
  initials: (first: string, last: string) => `${first[0] ?? ''}${last[0] ?? ''}`.toUpperCase(),
  SOURCE_LABELS: {} as Record<string, string>,
  STAGE_COLORS: {} as Record<string, string>,
}));

vi.mock('../../../../lib/format', () => ({
  candidateGradient: () => ['#000', '#fff'],
}));

vi.mock('../ApplicantsTagEditor', () => ({
  default: () => <div data-testid="tag-editor" />,
}));

// ── Fixture ───────────────────────────────────────────────────────────────

type AddressOverrides = {
  address_line_1?: string | null;
  address_line_2?: string | null;
  town?: string | null;
  county?: string | null;
  postcode?: string | null;
};

const BASE_APPLICANT = {
  id: 'cand-1',
  applicationId: 'app-1',
  first_name: 'Jane',
  last_name: 'Doe',
  email: 'jane@example.com',
  pipeline_stage: 'applied',
};

function renderHeader(overrides: AddressOverrides = {}) {
  return render(
    <ApplicationsProfileHeader
      applicant={{ ...BASE_APPLICANT, ...overrides }}
      tags={[]}
      onTagsChange={vi.fn()}
    />,
  );
}

// ── Address display ───────────────────────────────────────────────────────

describe('Address display', () => {
  it('renders all 5 structured fields joined by commas', () => {
    renderHeader({
      address_line_1: '10 Downing Street',
      address_line_2: 'Westminster',
      town: 'London',
      county: 'Greater London',
      postcode: 'SW1A 2AA',
    });
    expect(
      screen.getByText('10 Downing Street, Westminster, London, Greater London, SW1A 2AA'),
    ).toBeInTheDocument();
  });

  it('omits empty fields — no double commas', () => {
    renderHeader({
      address_line_1: '10 Downing Street',
      town: 'London',
      postcode: 'SW1A 2AA',
    });
    expect(screen.getByText('10 Downing Street, London, SW1A 2AA')).toBeInTheDocument();
  });

  it('renders postcode-only address', () => {
    renderHeader({ postcode: 'EC1A 1BB' });
    expect(screen.getByText('EC1A 1BB')).toBeInTheDocument();
  });

  it('hides address row when all fields are null', () => {
    renderHeader();
    expect(screen.queryByTestId('icon-map-pin')).not.toBeInTheDocument();
  });
});

// ── Google Maps link ──────────────────────────────────────────────────────

describe('Google Maps link', () => {
  it('wraps MapPin in an anchor with encoded postcode when postcode is set', () => {
    renderHeader({
      address_line_1: '1 Infinite Loop',
      postcode: 'SW1A 2AA',
    });
    const link = screen.getByRole('link', { name: /open in google maps/i });
    expect(link).toHaveAttribute(
      'href',
      'https://www.google.com/maps/search/?api=1&query=SW1A%202AA',
    );
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('renders plain MapPin (no anchor) when postcode is absent', () => {
    renderHeader({ address_line_1: '1 Infinite Loop', town: 'London' });
    expect(screen.getByTestId('icon-map-pin')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /open in google maps/i })).not.toBeInTheDocument();
  });
});

// ── Truncation ────────────────────────────────────────────────────────────

describe('Truncation', () => {
  it('truncates addresses longer than 120 chars and sets title attr to full string', () => {
    const long = 'A'.repeat(60) + ', ' + 'B'.repeat(60) + ', London, SW1A 2AA';
    renderHeader({ address_line_1: 'A'.repeat(60), address_line_2: 'B'.repeat(60), town: 'London', postcode: 'SW1A 2AA' });

    const span = screen.getByTitle(long);
    expect(span).toBeInTheDocument();
    expect(span.textContent).toMatch(/…$/);
    expect(span.textContent!.replace('…', '').length).toBeLessThanOrEqual(120);
  });

  it('does not truncate or add title when address is exactly 120 chars', () => {
    // 'A'.repeat(115) + ', SW1' = 115 + 2 + 3 = 120 chars exactly
    const addr = 'A'.repeat(115) + ', SW1';
    renderHeader({ address_line_1: 'A'.repeat(115), postcode: 'SW1' });

    expect(screen.getByText(addr)).toBeInTheDocument();
    expect(screen.queryByTitle(addr)).not.toBeInTheDocument();
  });
});
