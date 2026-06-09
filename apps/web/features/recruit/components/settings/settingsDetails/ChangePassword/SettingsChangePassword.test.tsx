import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Mock } from 'vitest';
import SettingsChangePassword from './SettingsChangePassword';

vi.mock('@/features/recruit/stores/authStore');
vi.mock('@/features/recruit/stores/uiStore');
vi.mock('@/lib/auth/auth-api');

import { useAuthStore } from '@/features/recruit/stores/authStore';
import { useUiStore } from '@/features/recruit/stores/uiStore';
import { changePassword } from '@/lib/auth/auth-api';

const mockUseAuthStore = useAuthStore as unknown as Mock;
const mockUseUiStore = useUiStore as unknown as Mock;
const mockChangePassword = changePassword as Mock;

// A password that satisfies all 5 rules
const VALID_PASSWORD = 'TestPass1!';

describe('SettingsChangePassword', () => {
  const addToast = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuthStore.mockImplementation(
      (selector: (s: { accessToken: string }) => unknown) =>
        selector({ accessToken: 'mock-token' }),
    );
    mockUseUiStore.mockImplementation(
      (selector: (s: { addToast: typeof addToast }) => unknown) => selector({ addToast }),
    );
  });

  // ── View mode ────────────────────────────────────────────────────────────────

  it('renders Edit Password button in view mode', () => {
    render(<SettingsChangePassword />);
    expect(screen.getByRole('button', { name: /Edit Password/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Update Password/ })).not.toBeInTheDocument();
  });

  it('shows masked placeholder for all fields in view mode', () => {
    const { container } = render(<SettingsChangePassword />);
    const inputs = container.querySelectorAll('input');
    inputs.forEach((input) => {
      expect(input).toBeDisabled();
      expect(input.placeholder).toBe('••••••••');
    });
  });

  it('shows no success banner initially', () => {
    render(<SettingsChangePassword />);
    expect(screen.queryByText(/password has been updated/i)).not.toBeInTheDocument();
  });

  // ── Edit mode ────────────────────────────────────────────────────────────────

  it('enters edit mode when Edit Password is clicked', async () => {
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));

    expect(screen.getByRole('button', { name: /Update Password/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cancel/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Edit Password/ })).not.toBeInTheDocument();
  });

  it('enables fields with correct placeholders in edit mode', async () => {
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));

    expect(screen.getByPlaceholderText('Enter current password')).not.toBeDisabled();
    expect(screen.getByPlaceholderText('Enter new password')).not.toBeDisabled();
    expect(screen.getByPlaceholderText('Enter confirm password')).not.toBeDisabled();
  });

  it('returns to view mode and clears fields on Cancel', async () => {
    const user = userEvent.setup();
    const { container } = render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.type(screen.getByPlaceholderText('Enter current password'), 'somevalue');
    await user.click(screen.getByRole('button', { name: /Cancel/ }));

    expect(screen.getByRole('button', { name: /Edit Password/ })).toBeInTheDocument();
    container.querySelectorAll('input').forEach((input) => {
      expect(input.placeholder).toBe('••••••••');
      expect(input.value).toBe('');
    });
  });

  // ── Validation ───────────────────────────────────────────────────────────────

  it('shows error when current password is empty', async () => {
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.type(screen.getByPlaceholderText('Enter new password'), VALID_PASSWORD);
    await user.type(screen.getByPlaceholderText('Enter confirm password'), VALID_PASSWORD);
    await user.click(screen.getByRole('button', { name: /Update Password/ }));

    expect(screen.getByText('Current password is required')).toBeInTheDocument();
  });

  it('shows error when new password is empty', async () => {
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.type(screen.getByPlaceholderText('Enter current password'), 'current123');
    await user.click(screen.getByRole('button', { name: /Update Password/ }));

    expect(screen.getByText('New password is required')).toBeInTheDocument();
  });

  it('shows error when new password does not meet strength requirements', async () => {
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.type(screen.getByPlaceholderText('Enter current password'), 'current123');
    await user.type(screen.getByPlaceholderText('Enter new password'), 'weak');
    await user.type(screen.getByPlaceholderText('Enter confirm password'), 'weak');
    await user.click(screen.getByRole('button', { name: /Update Password/ }));

    expect(screen.getByText('Password does not meet all requirements')).toBeInTheDocument();
  });

  it('shows error when confirm password does not match new password', async () => {
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.type(screen.getByPlaceholderText('Enter current password'), 'current123');
    await user.type(screen.getByPlaceholderText('Enter new password'), VALID_PASSWORD);
    await user.type(screen.getByPlaceholderText('Enter confirm password'), 'DifferentPass1!');
    await user.click(screen.getByRole('button', { name: /Update Password/ }));

    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
  });

  it('shows inline error when new password equals current password without calling API', async () => {
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.type(screen.getByPlaceholderText('Enter current password'), VALID_PASSWORD);
    await user.type(screen.getByPlaceholderText('Enter new password'), VALID_PASSWORD);
    await user.type(screen.getByPlaceholderText('Enter confirm password'), VALID_PASSWORD);
    await user.click(screen.getByRole('button', { name: /Update Password/ }));

    expect(
      screen.getByText('New password must be different from the current password'),
    ).toBeInTheDocument();
    expect(mockChangePassword).not.toHaveBeenCalled();
  });

  it('does not call changePassword when validation fails', async () => {
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.click(screen.getByRole('button', { name: /Update Password/ }));

    expect(mockChangePassword).not.toHaveBeenCalled();
  });

  it('clears previous errors when re-submitting', async () => {
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.click(screen.getByRole('button', { name: /Update Password/ }));
    expect(screen.getByText('Current password is required')).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Enter current password'), 'current123');
    await user.click(screen.getByRole('button', { name: /Update Password/ }));

    expect(screen.queryByText('Current password is required')).not.toBeInTheDocument();
  });

  // ── Password rules panel ─────────────────────────────────────────────────────

  it('shows neutral indicators for all rules when new password is empty', async () => {
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));

    const ruleLabels = [
      'Minimum 8 characters',
      'At least one uppercase (A-Z)',
      'At least one lowercase (a-z)',
      'At least one number (0-9)',
      'At least one special character',
    ];
    ruleLabels.forEach((label) => {
      expect(screen.getByText(label)).toHaveClass('text-gray-500');
    });
  });

  it('shows all rules passing for a strong password', async () => {
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.type(screen.getByPlaceholderText('Enter new password'), VALID_PASSWORD);

    // All rule labels should be in emerald color (passed)
    const ruleLabels = [
      'Minimum 8 characters',
      'At least one uppercase (A-Z)',
      'At least one lowercase (a-z)',
      'At least one number (0-9)',
      'At least one special character',
    ];
    ruleLabels.forEach((label) => {
      expect(screen.getByText(label)).toHaveClass('text-emerald-600');
    });
  });

  it('shows failing rules in red for a weak password', async () => {
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    // "abc" — fails length, uppercase, number, special
    await user.type(screen.getByPlaceholderText('Enter new password'), 'abc');

    expect(screen.getByText('Minimum 8 characters')).toHaveClass('text-red-500');
    expect(screen.getByText('At least one uppercase (A-Z)')).toHaveClass('text-red-500');
    expect(screen.getByText('At least one lowercase (a-z)')).toHaveClass('text-emerald-600');
    expect(screen.getByText('At least one number (0-9)')).toHaveClass('text-red-500');
    expect(screen.getByText('At least one special character')).toHaveClass('text-red-500');
  });

  // ── Password visibility toggle ───────────────────────────────────────────────

  it('toggles new password field visibility', async () => {
    const user = userEvent.setup();
    const { container } = render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));

    const inputs = container.querySelectorAll('input');
    const newPasswordInput = inputs[1]!;

    expect(newPasswordInput.type).toBe('password');

    // The toggle buttons have tabIndex=-1; find the one for the new password field
    const toggleButtons = container.querySelectorAll('button[tabindex="-1"]');
    await user.click(toggleButtons[1]!);

    expect(newPasswordInput.type).toBe('text');

    // Click again to hide
    await user.click(toggleButtons[1]!);
    expect(newPasswordInput.type).toBe('password');
  });

  // ── Session expired ──────────────────────────────────────────────────────────

  it('shows session expired toast when accessToken is null', async () => {
    mockUseAuthStore.mockImplementation(
      (selector: (s: { accessToken: null }) => unknown) => selector({ accessToken: null }),
    );
    mockChangePassword.mockResolvedValue({});

    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.type(screen.getByPlaceholderText('Enter current password'), 'current123');
    await user.type(screen.getByPlaceholderText('Enter new password'), VALID_PASSWORD);
    await user.type(screen.getByPlaceholderText('Enter confirm password'), VALID_PASSWORD);
    await user.click(screen.getByRole('button', { name: /Update Password/ }));

    expect(addToast).toHaveBeenCalledWith({
      type: 'error',
      title: 'Session expired. Please log in again.',
    });
    expect(mockChangePassword).not.toHaveBeenCalled();
  });

  // ── Successful update ────────────────────────────────────────────────────────

  it('calls changePassword with token, current, and new password', async () => {
    mockChangePassword.mockResolvedValue({});
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.type(screen.getByPlaceholderText('Enter current password'), 'OldPass1!');
    await user.type(screen.getByPlaceholderText('Enter new password'), VALID_PASSWORD);
    await user.type(screen.getByPlaceholderText('Enter confirm password'), VALID_PASSWORD);
    await user.click(screen.getByRole('button', { name: /Update Password/ }));

    await waitFor(() => {
      expect(mockChangePassword).toHaveBeenCalledWith('mock-token', 'OldPass1!', VALID_PASSWORD);
    });
  });

  it('shows success banner after successful update', async () => {
    mockChangePassword.mockResolvedValue({});
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.type(screen.getByPlaceholderText('Enter current password'), 'OldPass1!');
    await user.type(screen.getByPlaceholderText('Enter new password'), VALID_PASSWORD);
    await user.type(screen.getByPlaceholderText('Enter confirm password'), VALID_PASSWORD);
    await user.click(screen.getByRole('button', { name: /Update Password/ }));

    await waitFor(() => {
      expect(screen.getByText(/password has been updated successfully/i)).toBeInTheDocument();
    });
  });

  it('exits edit mode and clears fields after successful update', async () => {
    mockChangePassword.mockResolvedValue({});
    const user = userEvent.setup();
    const { container } = render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.type(screen.getByPlaceholderText('Enter current password'), 'OldPass1!');
    await user.type(screen.getByPlaceholderText('Enter new password'), VALID_PASSWORD);
    await user.type(screen.getByPlaceholderText('Enter confirm password'), VALID_PASSWORD);
    await user.click(screen.getByRole('button', { name: /Update Password/ }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Edit Password/ })).toBeInTheDocument();
    });

    container.querySelectorAll('input').forEach((input) => {
      expect(input.value).toBe('');
    });
  });

  // ── API error handling ───────────────────────────────────────────────────────

  it('sets field error on INCORRECT_CURRENT_PASSWORD', async () => {
    mockChangePassword.mockRejectedValue({ error: { code: 'INCORRECT_CURRENT_PASSWORD' } });
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.type(screen.getByPlaceholderText('Enter current password'), 'WrongPass1!');
    await user.type(screen.getByPlaceholderText('Enter new password'), VALID_PASSWORD);
    await user.type(screen.getByPlaceholderText('Enter confirm password'), VALID_PASSWORD);
    await user.click(screen.getByRole('button', { name: /Update Password/ }));

    await waitFor(() => {
      expect(screen.getByText('Current password is incorrect')).toBeInTheDocument();
    });
  });

  it('sets field error on NEW_PASSWORD_SAME_AS_CURRENT from API (bcrypt-identical case)', async () => {
    // Uses distinct plain-text passwords so the client-side guard does NOT fire,
    // ensuring the catch block (not the pre-validation) is what's under test.
    const DIFFERENT_VALID_PASSWORD = 'OtherPass1!';
    mockChangePassword.mockRejectedValue({ error: { code: 'NEW_PASSWORD_SAME_AS_CURRENT' } });
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.type(screen.getByPlaceholderText('Enter current password'), DIFFERENT_VALID_PASSWORD);
    await user.type(screen.getByPlaceholderText('Enter new password'), VALID_PASSWORD);
    await user.type(screen.getByPlaceholderText('Enter confirm password'), VALID_PASSWORD);
    await user.click(screen.getByRole('button', { name: /Update Password/ }));

    await waitFor(() => {
      expect(mockChangePassword).toHaveBeenCalled();
      expect(
        screen.getByText('New password must be different from the current password'),
      ).toBeInTheDocument();
    });
  });

  it('shows error toast for unexpected API errors', async () => {
    mockChangePassword.mockRejectedValue(new Error('Server error'));
    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.type(screen.getByPlaceholderText('Enter current password'), 'OldPass1!');
    await user.type(screen.getByPlaceholderText('Enter new password'), VALID_PASSWORD);
    await user.type(screen.getByPlaceholderText('Enter confirm password'), VALID_PASSWORD);
    await user.click(screen.getByRole('button', { name: /Update Password/ }));

    await waitFor(() => {
      expect(addToast).toHaveBeenCalledWith({
        type: 'error',
        title: 'Failed to update password. Please try again.',
      });
    });
  });

  // ── Submitting state ─────────────────────────────────────────────────────────

  it('shows Updating… and disables button while submitting', async () => {
    let resolveChange!: () => void;
    mockChangePassword.mockReturnValue(new Promise<void>((res) => { resolveChange = res; }));

    const user = userEvent.setup();
    render(<SettingsChangePassword />);

    await user.click(screen.getByRole('button', { name: /Edit Password/ }));
    await user.type(screen.getByPlaceholderText('Enter current password'), 'OldPass1!');
    await user.type(screen.getByPlaceholderText('Enter new password'), VALID_PASSWORD);
    await user.type(screen.getByPlaceholderText('Enter confirm password'), VALID_PASSWORD);
    await user.click(screen.getByRole('button', { name: /Update Password/ }));

    await waitFor(() => {
      const btn = screen.getByRole('button', { name: /Updating/ });
      expect(btn).toBeInTheDocument();
      expect(btn).toBeDisabled();
    });

    resolveChange();
  });
});
