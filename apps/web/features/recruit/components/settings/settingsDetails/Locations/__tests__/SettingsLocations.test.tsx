import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SettingsLocations from '../SettingsLocations';
import { useSettingsLocations } from '@/features/recruit/hooks/useSettingsLocations';
import type { Location } from '@/features/recruit/api/settings/locations';

// ── Module mocks ────────────────────────────────────────────────────────────

vi.mock('@/features/recruit/hooks/useSettingsLocations', () => ({
  useSettingsLocations: vi.fn(),
}));

vi.mock('@/features/recruit/hooks/useCreateLocation', () => ({
  useCreateLocation: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/features/recruit/hooks/useUpdateLocation', () => ({
  useUpdateLocation: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/features/recruit/hooks/useDeactivateLocation', () => ({
  useDeactivateLocation: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/features/recruit/hooks/useActivateLocation', () => ({
  useActivateLocation: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/features/recruit/hooks/useDeleteLocation', () => ({
  useDeleteLocation: () => ({ mutate: vi.fn(), isPending: false }),
}));

vi.mock('@/features/recruit/stores/uiStore', () => ({
  useUiStore: (selector: (s: { addToast: () => void }) => unknown) =>
    selector({ addToast: vi.fn() }),
}));

vi.mock('@payezy/ui', () => ({
  Button: ({
    children,
    onClick,
    disabled,
    type,
    ...rest
  }: React.ButtonHTMLAttributes<HTMLButtonElement> & { children?: React.ReactNode }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      type={(type as 'button' | 'submit' | 'reset') ?? 'button'}
      {...rest}
    >
      {children}
    </button>
  ),
  Select: ({
    children,
  }: {
    value: string;
    onValueChange: (v: string) => void;
    children: React.ReactNode;
  }) => <div data-testid="select">{children}</div>,
  SelectTrigger: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SelectValue: () => null,
  SelectContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SelectItem: ({ value, children }: { value: string; children: React.ReactNode }) => (
    <option value={value}>{children}</option>
  ),
  Input: React.forwardRef(
    (props: React.InputHTMLAttributes<HTMLInputElement>, ref: React.Ref<HTMLInputElement>) => (
      <input ref={ref} {...props} />
    ),
  ),
  Label: ({ children }: { children: React.ReactNode }) => <label>{children}</label>,
}));

// ── Fixtures ────────────────────────────────────────────────────────────────

const ACTIVE_LOC: Location = {
  id: 'loc-1',
  name: 'London HQ',
  street: '1 Canada Square',
  city: 'London',
  postalCode: 'E14 5AB',
  country: 'United Kingdom',
  isActive: true,
  createdAt: '2026-01-01T10:00:00.000Z',
};

const INACTIVE_LOC: Location = {
  id: 'loc-2',
  name: 'Old Manchester',
  street: null,
  city: 'Manchester',
  postalCode: null,
  country: 'United Kingdom',
  isActive: false,
  createdAt: '2025-12-01T10:00:00.000Z',
};

function makePaginated(items: Location[], overrideMeta?: Partial<{ total: number; totalPages: number }>) {
  return {
    data: items,
    meta: { total: items.length, page: 1, limit: 10, totalPages: 1, ...overrideMeta },
  };
}

function mockLocations(items: Location[], loading = false) {
  vi.mocked(useSettingsLocations).mockReturnValue({
    data: loading ? undefined : makePaginated(items),
    isLoading: loading,
  } as unknown as ReturnType<typeof useSettingsLocations>);
}

// ── Tests ────────────────────────────────────────────────────────────────────

describe('SettingsLocations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('loading state', () => {
    it('renders 3 shimmer skeleton rows while loading', () => {
      mockLocations([], true);
      const { container } = render(<SettingsLocations />);
      expect(container.querySelectorAll('.animate-shimmer')).toHaveLength(3);
    });

    it('does not render location rows while loading', () => {
      mockLocations([], true);
      render(<SettingsLocations />);
      expect(screen.queryByText('London HQ')).not.toBeInTheDocument();
    });
  });

  describe('location list — active', () => {
    beforeEach(() => mockLocations([ACTIVE_LOC]));

    it('renders the location name', () => {
      render(<SettingsLocations />);
      expect(screen.getByText('London HQ')).toBeInTheDocument();
    });

    it('renders the address details', () => {
      render(<SettingsLocations />);
      expect(screen.getByText(/1 Canada Square/)).toBeInTheDocument();
    });

    it('shows Edit and Set-inactive buttons for an active location', () => {
      render(<SettingsLocations />);
      expect(screen.getByTitle('Edit')).toBeInTheDocument();
      expect(screen.getByTitle('Set inactive')).toBeInTheDocument();
    });

    it('does not show an "Inactive" badge for an active location', () => {
      render(<SettingsLocations />);
      expect(screen.queryByText('Inactive')).not.toBeInTheDocument();
    });
  });

  describe('location list — inactive', () => {
    beforeEach(() => mockLocations([INACTIVE_LOC]));

    it('renders the location name', () => {
      render(<SettingsLocations />);
      expect(screen.getByText('Old Manchester')).toBeInTheDocument();
    });

    it('shows an "Inactive" badge', () => {
      render(<SettingsLocations />);
      expect(screen.getByText('Inactive')).toBeInTheDocument();
    });

    it('shows Restore and Delete buttons for an inactive location', () => {
      render(<SettingsLocations />);
      expect(screen.getByTitle('Restore to active')).toBeInTheDocument();
      expect(screen.getByTitle('Delete')).toBeInTheDocument();
    });
  });

  describe('results count text', () => {
    it('shows "Showing 1-1 of 1 locations" for a single item on page 1', () => {
      mockLocations([ACTIVE_LOC]);
      render(<SettingsLocations />);
      expect(screen.getByText('Showing 1-1 of 1 locations')).toBeInTheDocument();
    });

    it('shows "Showing 0-0 of 0 locations" when the list is empty', () => {
      vi.mocked(useSettingsLocations).mockReturnValue({
        data: makePaginated([], { total: 0, totalPages: 0 }),
        isLoading: false,
      } as unknown as ReturnType<typeof useSettingsLocations>);
      render(<SettingsLocations />);
      expect(screen.getByText('Showing 0-0 of 0 locations')).toBeInTheDocument();
    });

    it('shows "Showing 1-10 of 25 locations" for page 1 of a multi-page list', () => {
      vi.mocked(useSettingsLocations).mockReturnValue({
        data: {
          data: Array.from({ length: 10 }, (_, i) => ({ ...ACTIVE_LOC, id: `loc-${i}` })),
          meta: { total: 25, page: 1, limit: 10, totalPages: 3 },
        },
        isLoading: false,
      } as unknown as ReturnType<typeof useSettingsLocations>);
      render(<SettingsLocations />);
      expect(screen.getByText('Showing 1-10 of 25 locations')).toBeInTheDocument();
    });
  });

  describe('add location form', () => {
    beforeEach(() => mockLocations([]));

    it('opens the add form when "Add Location" is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsLocations />);
      await user.click(screen.getByText('Add Location'));
      expect(screen.getByText('New Location')).toBeInTheDocument();
    });

    it('closes the add form when its X button is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsLocations />);
      await user.click(screen.getByText('Add Location'));
      expect(screen.getByText('New Location')).toBeInTheDocument();
      await user.click(screen.getByText('Cancel'));
      expect(screen.queryByText('New Location')).not.toBeInTheDocument();
    });
  });

  describe('edit form', () => {
    beforeEach(() => mockLocations([ACTIVE_LOC]));

    it('opens the inline edit form when Edit is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsLocations />);
      await user.click(screen.getByTitle('Edit'));
      expect(screen.getByText('Save Changes')).toBeInTheDocument();
    });

    it('closes the edit form when Close is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsLocations />);
      await user.click(screen.getByTitle('Edit'));
      expect(screen.getByText('Save Changes')).toBeInTheDocument();
      await user.click(screen.getByText('Close'));
      expect(screen.queryByText('Save Changes')).not.toBeInTheDocument();
    });
  });

  describe('deactivate modal', () => {
    beforeEach(() => mockLocations([ACTIVE_LOC]));

    it('opens the deactivate confirmation modal when Ban is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsLocations />);
      await user.click(screen.getByTitle('Set inactive'));
      expect(screen.getByText('Set Inactive')).toBeInTheDocument();
    });

    it('closes the deactivate modal when Cancel is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsLocations />);
      await user.click(screen.getByTitle('Set inactive'));
      await user.click(screen.getByText('Cancel'));
      expect(screen.queryByText('Set Inactive')).not.toBeInTheDocument();
    });
  });

  describe('delete modal', () => {
    beforeEach(() => mockLocations([INACTIVE_LOC]));

    it('opens the delete confirmation modal when Delete is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsLocations />);
      await user.click(screen.getByTitle('Delete'));
      expect(screen.getByText(/removed from the dropdown/i)).toBeInTheDocument();
    });

    it('closes the delete modal when Cancel is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsLocations />);
      await user.click(screen.getByTitle('Delete'));
      await user.click(screen.getByText('Cancel'));
      expect(screen.queryByText(/removed from the dropdown/i)).not.toBeInTheDocument();
    });
  });

  describe('revert modal', () => {
    beforeEach(() => mockLocations([INACTIVE_LOC]));

    it('opens the revert confirmation modal when Restore is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsLocations />);
      await user.click(screen.getByTitle('Restore to active'));
      expect(screen.getByText('Restore')).toBeInTheDocument();
    });

    it('closes the revert modal when Cancel is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsLocations />);
      await user.click(screen.getByTitle('Restore to active'));
      await user.click(screen.getByText('Cancel'));
      expect(screen.queryByText('Restore')).not.toBeInTheDocument();
    });
  });
});
