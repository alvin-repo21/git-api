import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EmploymentPreferenceSegmentedControl from '../EmploymentPreferenceSegmentedControl';

describe('EmploymentPreferenceSegmentedControl', () => {
  it('renders all three options', () => {
    render(<EmploymentPreferenceSegmentedControl value={null} onChange={() => {}} />);
    expect(screen.getByRole('radio', { name: 'Permanent' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Temporary' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Both' })).toBeTruthy();
  });

  it('reflects the selected value via aria-checked', () => {
    render(<EmploymentPreferenceSegmentedControl value="BOTH" onChange={() => {}} />);
    expect(screen.getByRole('radio', { name: 'Both' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('radio', { name: 'Permanent' }).getAttribute('aria-checked')).toBe(
      'false',
    );
  });

  it('calls onChange with the picked enum value', async () => {
    const onChange = vi.fn();
    render(<EmploymentPreferenceSegmentedControl value={null} onChange={onChange} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Temporary' }));
    expect(onChange).toHaveBeenCalledWith('TEMPORARY');
  });

  it('exposes invalid state via aria-invalid', () => {
    render(
      <EmploymentPreferenceSegmentedControl value={null} onChange={() => {}} invalid />,
    );
    const group = screen.getByRole('radiogroup');
    expect(group.getAttribute('aria-invalid')).toBe('true');
  });
});
