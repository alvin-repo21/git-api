import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import EmploymentPreferenceBadge from '../EmploymentPreferenceBadge';

describe('EmploymentPreferenceBadge', () => {
  it.each([
    ['PERMANENT', 'Permanent'],
    ['TEMPORARY', 'Temporary'],
    ['BOTH', 'Both'],
  ] as const)('renders %s as "%s"', (value, label) => {
    render(<EmploymentPreferenceBadge value={value} />);
    expect(screen.getByText(label)).toBeTruthy();
  });

  it('renders "Not set" for null', () => {
    render(<EmploymentPreferenceBadge value={null} />);
    expect(screen.getByText('Not set')).toBeTruthy();
  });

  it('renders "Not set" for undefined', () => {
    render(<EmploymentPreferenceBadge value={undefined} />);
    expect(screen.getByText('Not set')).toBeTruthy();
  });
});
