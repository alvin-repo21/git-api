/**
 * PE-404 — SettingsSidebar shows only sections the user's permissions allow.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

import SettingsSidebar from '../SettingsSidebar';

const can = vi.fn();

vi.mock('../../../hooks/useAbility', () => ({
  useAbility: () => ({ can }),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/recruit/settings/change-password',
}));

vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

/** Grant only the listed `action:Subject` pairs. */
function grant(...pairs: string[]) {
  const set = new Set(pairs);
  can.mockImplementation((action: string, subject: string) => set.has(`${action}:${subject}`));
}

describe('SettingsSidebar (PE-404)', () => {
  beforeEach(() => can.mockReset());

  it('shows every section for an admin (manage all)', () => {
    can.mockReturnValue(true);
    render(<SettingsSidebar />);
    for (const label of [
      'Departments',
      'Locations',
      'Compliance',
      'Email Templates',
      'Date & Time',
      'Change Password',
      'Team & Permissions',
      'Integrations',
      'Notifications',
    ]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
  });

  it('shows only permitted sections for a recruiter (no settings:read)', () => {
    grant('read:EmailTemplate', 'read:TeamMember', 'read:Integrations');
    render(<SettingsSidebar />);
    // Allowed
    expect(screen.getByText('Email Templates')).toBeInTheDocument();
    expect(screen.getByText('Team & Permissions')).toBeInTheDocument();
    expect(screen.getByText('Integrations')).toBeInTheDocument();
    expect(screen.getByText('Change Password')).toBeInTheDocument(); // always
    // Hidden (require settings:read)
    expect(screen.queryByText('Departments')).not.toBeInTheDocument();
    expect(screen.queryByText('Locations')).not.toBeInTheDocument();
    expect(screen.queryByText('Compliance')).not.toBeInTheDocument();
    expect(screen.queryByText('Date & Time')).not.toBeInTheDocument();
    expect(screen.queryByText('Notifications')).not.toBeInTheDocument();
  });

  it('shows only Change Password and hides the System group when nothing is permitted', () => {
    can.mockReturnValue(false);
    render(<SettingsSidebar />);
    expect(screen.getByText('Change Password')).toBeInTheDocument();
    expect(screen.queryByText('System')).not.toBeInTheDocument();
    expect(screen.queryByText('Team & Permissions')).not.toBeInTheDocument();
    expect(screen.queryByText('Integrations')).not.toBeInTheDocument();
  });
});
