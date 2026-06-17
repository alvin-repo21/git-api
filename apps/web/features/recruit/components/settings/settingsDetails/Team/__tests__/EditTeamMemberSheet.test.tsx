/**
 * PE-408 — Unit tests: EditTeamMemberSheet
 *
 * Regression cover for the bug where the Access Level dropdown opened blank
 * instead of showing the member's current role. The sheet now mounts a fresh
 * form per member (keyed on id) seeding defaultValues directly from the member,
 * so the controlled Select reflects the role from the first render.
 */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import type { TeamMemberResponse } from '@payezy/contracts';

import EditTeamMemberSheet from '../EditTeamMemberSheet';

// ── Mocks ───────────────────────────────────────────────────────────────────
// Surface the controlled Select value through a native <select> so we can read
// the seeded value (mirrors the LocationForm test pattern).
vi.mock('@payezy/ui', () => ({
  Select: ({
    value,
    onValueChange,
    children,
  }: {
    value: string;
    onValueChange: (v: string) => void;
    children: React.ReactNode;
  }) => (
    <select
      data-testid="access-level-select"
      value={value}
      onChange={(e) => onValueChange(e.target.value)}
    >
      {children}
    </select>
  ),
  SelectTrigger: () => null,
  SelectValue: () => null,
  SelectContent: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  SelectItem: ({ value, children }: { value: string; children: React.ReactNode }) => (
    <option value={value}>{children}</option>
  ),
}));

vi.mock('@/features/recruit/hooks/useUpdateTeamMember', () => ({
  useUpdateTeamMember: () => ({ mutateAsync: vi.fn(), error: null, reset: vi.fn() }),
}));

vi.mock('@/features/recruit/stores/uiStore', () => ({
  useUiStore: (selector: (s: { addToast: () => void }) => unknown) =>
    selector({ addToast: vi.fn() }),
}));

// ── Fixtures ─────────────────────────────────────────────────────────────────
function makeMember(overrides: Partial<TeamMemberResponse> = {}): TeamMemberResponse {
  return {
    id: 'tm-1',
    userId: 'u-1',
    fullName: 'Dinu Babu',
    email: 'dinu@devcorp.com',
    title: 'Senior Recruiter',
    accessLevel: 'HR_MANAGER',
    department: 'People',
    status: 'ACTIVE',
    invitedAt: null,
    acceptedAt: null,
    deactivatedAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('EditTeamMemberSheet', () => {
  it('renders nothing when closed', () => {
    const { container } = render(
      <EditTeamMemberSheet open={false} member={makeMember()} onOpenChange={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing when there is no member', () => {
    const { container } = render(
      <EditTeamMemberSheet open member={null} onOpenChange={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("seeds the Access Level select with the member's current role (PE-408)", () => {
    render(<EditTeamMemberSheet open member={makeMember()} onOpenChange={vi.fn()} />);
    expect(screen.getByTestId('access-level-select')).toHaveValue('HR_MANAGER');
  });

  it('seeds a different role correctly', () => {
    render(
      <EditTeamMemberSheet
        open
        member={makeMember({ accessLevel: 'HIRING_MANAGER' })}
        onOpenChange={vi.fn()}
      />,
    );
    expect(screen.getByTestId('access-level-select')).toHaveValue('HIRING_MANAGER');
  });

  it('pre-fills the full name and job title from the member', () => {
    render(<EditTeamMemberSheet open member={makeMember()} onOpenChange={vi.fn()} />);
    expect(screen.getByPlaceholderText('e.g. Jane Doe')).toHaveValue('Dinu Babu');
    expect(screen.getByPlaceholderText('e.g. Senior Recruiter')).toHaveValue('Senior Recruiter');
  });
});
