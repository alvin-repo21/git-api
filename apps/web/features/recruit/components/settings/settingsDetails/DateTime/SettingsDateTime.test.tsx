import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Mock } from 'vitest';
import SettingsDateTime from './SettingsDateTime';

vi.mock('@/features/recruit/hooks/useSettingsDateTime');
vi.mock('@/features/recruit/hooks/useUpdateDateTimeSettings');
vi.mock('@/features/recruit/stores/uiStore');

import { useSettingsDateTime } from '@/features/recruit/hooks/useSettingsDateTime';
import { useUpdateDateTimeSettings } from '@/features/recruit/hooks/useUpdateDateTimeSettings';
import { useUiStore } from '@/features/recruit/stores/uiStore';

const mockUseSettingsDateTime = useSettingsDateTime as Mock;
const mockUseUpdateDateTimeSettings = useUpdateDateTimeSettings as Mock;
const mockUseUiStore = useUiStore as unknown as Mock;

describe('SettingsDateTime', () => {
  const addToast = vi.fn();
  const mutateAsync = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSettingsDateTime.mockReturnValue({
      data: { timeFormat: '24_hour', dateFormat: 'DD-MM-YYYY' },
      isLoading: false,
    });
    mockUseUpdateDateTimeSettings.mockReturnValue({ mutateAsync, isPending: false });
    mockUseUiStore.mockImplementation(
      (selector: (s: { addToast: typeof addToast }) => unknown) => selector({ addToast }),
    );
  });

  // ── Loading ──────────────────────────────────────────────────────────────────

  it('shows skeleton placeholders while loading', () => {
    mockUseSettingsDateTime.mockReturnValue({ data: undefined, isLoading: true });
    const { container } = render(<SettingsDateTime />);
    expect(container.querySelector('.animate-pulse')).not.toBeNull();
  });

  // ── View mode ────────────────────────────────────────────────────────────────

  it('renders Edit Settings button in view mode', () => {
    render(<SettingsDateTime />);
    expect(screen.getByRole('button', { name: /Edit Settings/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Update Settings/ })).not.toBeInTheDocument();
  });

  it('shows Active badge on the selected time and date formats', () => {
    render(<SettingsDateTime />);
    const badges = screen.getAllByText('Active');
    expect(badges).toHaveLength(2);
  });

  it('shows the correct active time format label', () => {
    render(<SettingsDateTime />);
    // 24_hour is selected — its button contains "Active"
    const btn = screen.getByRole('button', { name: /24-hour.*Active/ });
    expect(btn).toBeInTheDocument();
  });

  it('shows the correct active date format label', () => {
    render(<SettingsDateTime />);
    const btn = screen.getByRole('button', { name: /DD-MM-YYYY.*Active/ });
    expect(btn).toBeInTheDocument();
  });

  it('keeps format buttons disabled in view mode', () => {
    render(<SettingsDateTime />);
    for (const btn of screen.getAllByRole('button', { name: /hour|YYYY/ })) {
      expect(btn).toBeDisabled();
    }
  });

  // ── Edit mode ────────────────────────────────────────────────────────────────

  it('enters edit mode when Edit Settings is clicked', async () => {
    const user = userEvent.setup();
    render(<SettingsDateTime />);

    await user.click(screen.getByRole('button', { name: /Edit Settings/ }));

    expect(screen.getByRole('button', { name: /Update Settings/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cancel/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Edit Settings/ })).not.toBeInTheDocument();
  });

  it('enables format buttons in edit mode', async () => {
    const user = userEvent.setup();
    render(<SettingsDateTime />);

    await user.click(screen.getByRole('button', { name: /Edit Settings/ }));

    const btn12 = screen.getByRole('button', { name: /12-hour \(AM\/PM\)/ });
    expect(btn12).not.toBeDisabled();
  });

  it('hides Active badges in edit mode', async () => {
    const user = userEvent.setup();
    render(<SettingsDateTime />);

    await user.click(screen.getByRole('button', { name: /Edit Settings/ }));

    expect(screen.queryByText('Active')).not.toBeInTheDocument();
  });

  it('reverts draft and exits edit mode on Cancel', async () => {
    const user = userEvent.setup();
    render(<SettingsDateTime />);

    await user.click(screen.getByRole('button', { name: /Edit Settings/ }));
    // Change selection
    await user.click(screen.getByRole('button', { name: /12-hour \(AM\/PM\)/ }));
    await user.click(screen.getByRole('button', { name: /Cancel/ }));

    // Back to view mode — 24-hour should still be the active format
    expect(screen.getByRole('button', { name: /24-hour.*Active/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Edit Settings/ })).toBeInTheDocument();
  });

  // ── Save ─────────────────────────────────────────────────────────────────────

  it('calls mutateAsync with the selected time and date format', async () => {
    mutateAsync.mockResolvedValue({});
    const user = userEvent.setup();
    render(<SettingsDateTime />);

    await user.click(screen.getByRole('button', { name: /Edit Settings/ }));
    await user.click(screen.getByRole('button', { name: /12-hour \(AM\/PM\)/ }));
    await user.click(screen.getByRole('button', { name: /^MM-DD-YYYY$/ }));
    await user.click(screen.getByRole('button', { name: /Update Settings/ }));

    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalledWith({
        timeFormat: '12_hour',
        dateFormat: 'MM-DD-YYYY',
      });
    });
  });

  it('shows success banner after saving', async () => {
    mutateAsync.mockResolvedValue({});
    const user = userEvent.setup();
    render(<SettingsDateTime />);

    await user.click(screen.getByRole('button', { name: /Edit Settings/ }));
    await user.click(screen.getByRole('button', { name: /Update Settings/ }));

    await waitFor(() => {
      expect(screen.getByText(/Date & Time settings saved/)).toBeInTheDocument();
    });
  });

  it('exits edit mode after successful save', async () => {
    mutateAsync.mockResolvedValue({});
    const user = userEvent.setup();
    render(<SettingsDateTime />);

    await user.click(screen.getByRole('button', { name: /Edit Settings/ }));
    await user.click(screen.getByRole('button', { name: /Update Settings/ }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Edit Settings/ })).toBeInTheDocument();
    });
  });

  it('shows error toast when save fails', async () => {
    mutateAsync.mockRejectedValue(new Error('Network error'));
    const user = userEvent.setup();
    render(<SettingsDateTime />);

    await user.click(screen.getByRole('button', { name: /Edit Settings/ }));
    await user.click(screen.getByRole('button', { name: /Update Settings/ }));

    await waitFor(() => {
      expect(addToast).toHaveBeenCalledWith({
        type: 'error',
        title: 'Failed to save settings. Please try again.',
      });
    });
  });

  it('stays in edit mode when save fails', async () => {
    mutateAsync.mockRejectedValue(new Error('Network error'));
    const user = userEvent.setup();
    render(<SettingsDateTime />);

    await user.click(screen.getByRole('button', { name: /Edit Settings/ }));
    await user.click(screen.getByRole('button', { name: /Update Settings/ }));

    await waitFor(() => {
      expect(addToast).toHaveBeenCalled();
    });

    expect(screen.getByRole('button', { name: /Update Settings/ })).toBeInTheDocument();
  });

  // ── Pending state ────────────────────────────────────────────────────────────

  it('shows Saving… and disables the button while mutation is pending', async () => {
    mockUseUpdateDateTimeSettings.mockReturnValue({ mutateAsync, isPending: true });
    const user = userEvent.setup();
    render(<SettingsDateTime />);

    await user.click(screen.getByRole('button', { name: /Edit Settings/ }));

    const savingBtn = screen.getByRole('button', { name: /Saving/ });
    expect(savingBtn).toBeInTheDocument();
    expect(savingBtn).toBeDisabled();
  });

  // ── Defaults ─────────────────────────────────────────────────────────────────

  it('uses contract defaults when no settings data is loaded', () => {
    mockUseSettingsDateTime.mockReturnValue({ data: null, isLoading: false });
    render(<SettingsDateTime />);
    // Default: 12_hour + MM-DD-YYYY — one Active badge per group = 2 total
    expect(screen.getAllByText('Active')).toHaveLength(2);
    expect(screen.getByRole('button', { name: /12-hour \(AM\/PM\).*Active/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /MM-DD-YYYY.*Active/ })).toBeInTheDocument();
  });

  // ── All format options ────────────────────────────────────────────────────────

  it.each([
    ['12_hour', '12-hour (AM/PM)'],
    ['24_hour', '24-hour'],
  ])('can select time format %s', async (format, label) => {
    mutateAsync.mockResolvedValue({});
    const user = userEvent.setup();
    render(<SettingsDateTime />);

    await user.click(screen.getByRole('button', { name: /Edit Settings/ }));
    await user.click(screen.getByRole('button', { name: label }));
    await user.click(screen.getByRole('button', { name: /Update Settings/ }));

    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({ timeFormat: format }),
      );
    });
  });

  it.each(['DD-MM-YYYY', 'MM-DD-YYYY', 'YYYY-MM-DD'])(
    'can select date format %s',
    async (format) => {
      mutateAsync.mockResolvedValue({});
      const user = userEvent.setup();
      render(<SettingsDateTime />);

      await user.click(screen.getByRole('button', { name: /Edit Settings/ }));
      await user.click(screen.getByRole('button', { name: new RegExp(`^${format}$`) }));
      await user.click(screen.getByRole('button', { name: /Update Settings/ }));

      await waitFor(() => {
        expect(mutateAsync).toHaveBeenCalledWith(
          expect.objectContaining({ dateFormat: format }),
        );
      });
    },
  );
});
