import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SettingsDepartments from '../SettingsDepartments';
import { useSettingsDepartments } from '@/features/recruit/hooks/useSettingsDepartments';
import type { Department } from '@/features/recruit/api/settings/departments';

// ── Module mocks ────────────────────────────────────────────────────────────

vi.mock('@/features/recruit/hooks/useSettingsDepartments', () => ({
  useSettingsDepartments: vi.fn(),
}));

vi.mock('@/features/recruit/hooks/useCreateDepartment', () => ({
  useCreateDepartment: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/features/recruit/hooks/useUpdateDepartment', () => ({
  useUpdateDepartment: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/features/recruit/hooks/useDeactivateDepartment', () => ({
  useDeactivateDepartment: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/features/recruit/hooks/useActivateDepartment', () => ({
  useActivateDepartment: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/features/recruit/hooks/useDeleteDepartment', () => ({
  useDeleteDepartment: () => ({ mutate: vi.fn(), isPending: false }),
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

const ACTIVE_DEPT: Department = {
  id: 'dept-1',
  name: 'Engineering',
  headName: 'James Carter',
  isActive: true,
  createdAt: '2026-01-01T10:00:00.000Z',
};

const INACTIVE_DEPT: Department = {
  id: 'dept-2',
  name: 'Old Marketing',
  headName: null,
  isActive: false,
  createdAt: '2025-12-01T10:00:00.000Z',
};

function makePaginated(
  items: Department[],
  overrideMeta?: Partial<{ total: number; totalPages: number }>,
) {
  return {
    data: items,
    meta: { total: items.length, page: 1, limit: 10, totalPages: 1, ...overrideMeta },
  };
}

function mockDepartments(items: Department[], loading = false) {
  vi.mocked(useSettingsDepartments).mockReturnValue({
    data: loading ? undefined : makePaginated(items),
    isLoading: loading,
  } as unknown as ReturnType<typeof useSettingsDepartments>);
}

// ── Tests ────────────────────────────────────────────────────────────────────

describe('SettingsDepartments', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('loading state', () => {
    it('renders 3 shimmer skeleton rows while loading', () => {
      mockDepartments([], true);
      const { container } = render(<SettingsDepartments />);
      expect(container.querySelectorAll('.animate-shimmer')).toHaveLength(3);
    });

    it('does not render department rows while loading', () => {
      mockDepartments([], true);
      render(<SettingsDepartments />);
      expect(screen.queryByText('Engineering')).not.toBeInTheDocument();
    });
  });

  describe('department list — active', () => {
    beforeEach(() => mockDepartments([ACTIVE_DEPT]));

    it('renders the department name', () => {
      render(<SettingsDepartments />);
      expect(screen.getByText('Engineering')).toBeInTheDocument();
    });

    it('shows an "Active" badge', () => {
      render(<SettingsDepartments />);
      expect(screen.getByText('Active')).toBeInTheDocument();
    });

    it('shows Edit and Set-inactive buttons for an active department', () => {
      render(<SettingsDepartments />);
      expect(screen.getByTitle('Edit')).toBeInTheDocument();
      expect(screen.getByTitle('Set inactive')).toBeInTheDocument();
    });

    it('does not show Restore or Delete buttons for an active department', () => {
      render(<SettingsDepartments />);
      expect(screen.queryByTitle('Restore to active')).not.toBeInTheDocument();
      expect(screen.queryByTitle('Delete')).not.toBeInTheDocument();
    });
  });

  describe('department list — inactive', () => {
    beforeEach(() => mockDepartments([INACTIVE_DEPT]));

    it('renders the department name', () => {
      render(<SettingsDepartments />);
      expect(screen.getByText('Old Marketing')).toBeInTheDocument();
    });

    it('shows an "Inactive" badge', () => {
      render(<SettingsDepartments />);
      expect(screen.getByText('Inactive')).toBeInTheDocument();
    });

    it('shows Restore and Delete buttons for an inactive department', () => {
      render(<SettingsDepartments />);
      expect(screen.getByTitle('Restore to active')).toBeInTheDocument();
      expect(screen.getByTitle('Delete')).toBeInTheDocument();
    });

    it('does not show Edit or Set-inactive buttons for an inactive department', () => {
      render(<SettingsDepartments />);
      expect(screen.queryByTitle('Edit')).not.toBeInTheDocument();
      expect(screen.queryByTitle('Set inactive')).not.toBeInTheDocument();
    });
  });

  describe('results count text', () => {
    it('shows "Showing 1-1 of 1 departments" for a single item on page 1', () => {
      mockDepartments([ACTIVE_DEPT]);
      render(<SettingsDepartments />);
      expect(screen.getByText('Showing 1-1 of 1 departments')).toBeInTheDocument();
    });

    it('shows "Showing 0-0 of 0 departments" when the list is empty', () => {
      vi.mocked(useSettingsDepartments).mockReturnValue({
        data: makePaginated([], { total: 0, totalPages: 0 }),
        isLoading: false,
      } as unknown as ReturnType<typeof useSettingsDepartments>);
      render(<SettingsDepartments />);
      expect(screen.getByText('Showing 0-0 of 0 departments')).toBeInTheDocument();
    });

    it('shows "Showing 1-10 of 25 departments" for page 1 of a multi-page list', () => {
      vi.mocked(useSettingsDepartments).mockReturnValue({
        data: {
          data: Array.from({ length: 10 }, (_, i) => ({ ...ACTIVE_DEPT, id: `dept-${i}` })),
          meta: { total: 25, page: 1, limit: 10, totalPages: 3 },
        },
        isLoading: false,
      } as unknown as ReturnType<typeof useSettingsDepartments>);
      render(<SettingsDepartments />);
      expect(screen.getByText('Showing 1-10 of 25 departments')).toBeInTheDocument();
    });
  });

  describe('add department form', () => {
    beforeEach(() => mockDepartments([]));

    it('opens the add form when "Add Department" is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsDepartments />);
      await user.click(screen.getByText('Add Department'));
      expect(screen.getByText('New Department')).toBeInTheDocument();
    });

    it('renders the add form above the department list', async () => {
      mockDepartments([ACTIVE_DEPT]);
      const user = userEvent.setup();
      render(<SettingsDepartments />);
      await user.click(screen.getByText('Add Department'));
      const allText = document.body.textContent ?? '';
      expect(allText.indexOf('New Department')).toBeLessThan(allText.indexOf('Engineering'));
    });

    it('closes the add form when Cancel is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsDepartments />);
      await user.click(screen.getByText('Add Department'));
      await user.click(screen.getByText('Cancel'));
      expect(screen.queryByText('New Department')).not.toBeInTheDocument();
    });

    it('closing the add form with Add Department button open closes the add form', async () => {
      const user = userEvent.setup();
      render(<SettingsDepartments />);
      await user.click(screen.getByText('Add Department'));
      expect(screen.getByText('New Department')).toBeInTheDocument();
      // click the X button inside the add panel
      const xButtons = screen.getAllByRole('button');
      const xBtn = xButtons.find((b) => b.textContent === '');
      if (xBtn) await user.click(xBtn);
      expect(screen.queryByText('New Department')).not.toBeInTheDocument();
    });
  });

  describe('edit form', () => {
    beforeEach(() => mockDepartments([ACTIVE_DEPT]));

    it('opens the inline edit form when Edit is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsDepartments />);
      await user.click(screen.getByTitle('Edit'));
      expect(screen.getByText('Update')).toBeInTheDocument();
    });

    it('closes the edit form when Close is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsDepartments />);
      await user.click(screen.getByTitle('Edit'));
      expect(screen.getByText('Update')).toBeInTheDocument();
      await user.click(screen.getByText('Close'));
      expect(screen.queryByText('Update')).not.toBeInTheDocument();
    });

    it('closes the edit form when its Cancel button is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsDepartments />);
      await user.click(screen.getByTitle('Edit'));
      await user.click(screen.getByText('Cancel'));
      expect(screen.queryByText('Update')).not.toBeInTheDocument();
    });

    it('opening edit closes the add form if it was open', async () => {
      const user = userEvent.setup();
      render(<SettingsDepartments />);
      await user.click(screen.getByText('Add Department'));
      expect(screen.getByText('New Department')).toBeInTheDocument();
      await user.click(screen.getByTitle('Edit'));
      expect(screen.queryByText('New Department')).not.toBeInTheDocument();
    });
  });

  describe('deactivate modal', () => {
    beforeEach(() => mockDepartments([ACTIVE_DEPT]));

    it('opens the deactivate confirmation modal when Set inactive is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsDepartments />);
      await user.click(screen.getByTitle('Set inactive'));
      expect(screen.getByText('Set Inactive')).toBeInTheDocument();
    });

    it('closes the deactivate modal when Cancel is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsDepartments />);
      await user.click(screen.getByTitle('Set inactive'));
      await user.click(screen.getByText('Cancel'));
      expect(screen.queryByText('Set Inactive')).not.toBeInTheDocument();
    });
  });

  describe('delete modal', () => {
    beforeEach(() => mockDepartments([INACTIVE_DEPT]));

    it('opens the delete confirmation modal when Delete is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsDepartments />);
      await user.click(screen.getByTitle('Delete'));
      expect(screen.getByText(/removed from the dropdown/i)).toBeInTheDocument();
    });

    it('closes the delete modal when Cancel is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsDepartments />);
      await user.click(screen.getByTitle('Delete'));
      await user.click(screen.getByText('Cancel'));
      expect(screen.queryByText(/removed from the dropdown/i)).not.toBeInTheDocument();
    });
  });

  describe('revert modal', () => {
    beforeEach(() => mockDepartments([INACTIVE_DEPT]));

    it('opens the revert confirmation modal when Restore to active is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsDepartments />);
      await user.click(screen.getByTitle('Restore to active'));
      expect(screen.getByText('Restore')).toBeInTheDocument();
    });

    it('closes the revert modal when Cancel is clicked', async () => {
      const user = userEvent.setup();
      render(<SettingsDepartments />);
      await user.click(screen.getByTitle('Restore to active'));
      await user.click(screen.getByText('Cancel'));
      expect(screen.queryByText('Restore')).not.toBeInTheDocument();
    });
  });
});
