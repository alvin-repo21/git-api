import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import SettingsIntegrations from '../SettingsIntegrations';

// ── hoisted spies / mutable state ──────────────────────────────────────────
const mockPush = vi.hoisted(() => vi.fn());
const mockSearchParams = vi.hoisted(() => ({ current: new URLSearchParams() }));
const mockAuthorize = vi.hoisted(() => vi.fn());
const mockOpenPopup = vi.hoisted(() => vi.fn());
const mockRefetch = vi.hoisted(() => vi.fn());
const mockRole = vi.hoisted(() => ({ current: 'admin', isCompanyAdmin: false }));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
  useSearchParams: () => mockSearchParams.current,
}));

vi.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock('lucide-react', () => ({
  Activity: () => <span />,
  Plug: () => <span />,
  Search: () => <span />,
  ArrowLeft: () => <span />,
}));

vi.mock('nuqs', () => ({
  useQueryState: () => [null, vi.fn()],
}));

vi.mock('@payezy/ui', () => ({
  Input: (props: React.InputHTMLAttributes<HTMLInputElement>) => <input {...props} />,
}));

// Auth: role drives canRead/canManage (permissions.ts runs for real).
vi.mock('@/features/recruit/stores/authStore', () => ({
  useAuthStore: (
    selector: (s: { activeRole: { role: string } | null; isCompanyAdmin: boolean }) => unknown,
  ) => selector({ activeRole: { role: mockRole.current }, isCompanyAdmin: mockRole.isCompanyAdmin }),
}));

vi.mock('@/features/recruit/stores/uiStore', () => ({
  useUiStore: (selector: (s: { addToast: () => void }) => unknown) =>
    selector({ addToast: vi.fn() }),
}));

// One LinkedIn JOB_BOARD provider, NOT_CONNECTED, so ProviderCard shows "Connect".
vi.mock('@/features/recruit/hooks/useIntegrationsOverview', () => ({
  useIntegrationsOverview: () => ({
    data: {
      byCategory: {
        JOB_BOARD: [
          {
            key: 'LINKEDIN',
            category: 'JOB_BOARD',
            displayName: 'LinkedIn',
            description: 'Post jobs to LinkedIn',
            enabled: true,
            status: 'NOT_CONNECTED',
          },
        ],
      },
      summary: { connected: 0, available: 1, syncErrors: 0, lastSyncAt: null },
    },
    isLoading: false,
    isError: false,
    isSuccess: true,
    error: null,
    refetch: mockRefetch,
  }),
}));

vi.mock('@/features/recruit/hooks/useDisconnectIntegration', () => ({
  useDisconnectIntegration: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/features/recruit/hooks/useStartAuthorize', () => ({
  useStartAuthorize: () => ({ mutateAsync: mockAuthorize }),
}));

// Sibling modules — relative to the SUT (../) so the mock intercepts the same
// resolved module the component imports via './'.
vi.mock('../useOAuthPopup', () => ({
  useOAuthPopup: () => mockOpenPopup,
}));
vi.mock('../CategoryTabStrip', () => ({ __esModule: true, default: () => <div /> }));
vi.mock('../SummaryCards', () => ({ __esModule: true, default: () => <div /> }));
vi.mock('../ConfigureDrawer', () => ({ __esModule: true, default: () => <div /> }));
vi.mock('../ProviderCard', () => ({
  __esModule: true,
  default: ({ item, onConnect }: { item: { key: string }; onConnect: () => void }) => (
    <button type="button" onClick={onConnect}>{`connect-${item.key}`}</button>
  ),
}));
vi.mock('../integration-feature-flags', () => ({
  visibleCategories: () => ['JOB_BOARD'],
  CATEGORY_LABELS: { JOB_BOARD: 'Job Boards' },
}));

beforeEach(() => {
  vi.clearAllMocks();
  mockSearchParams.current = new URLSearchParams();
  mockRole.current = 'admin';
  mockRole.isCompanyAdmin = false;
  mockAuthorize.mockResolvedValue({ url: 'https://api.example/authorize' });
  mockOpenPopup.mockResolvedValue({ status: 'CONNECTED', providerKey: 'LINKEDIN', error: null });
  mockRefetch.mockResolvedValue(undefined);
});

describe('SettingsIntegrations — returnTo back-link (PE-366)', () => {
  it('shows a back-link to the job when a safe returnTo is present (admin)', () => {
    mockSearchParams.current = new URLSearchParams({
      returnTo: '/recruit/jobs/abc/edit?step=publish',
    });
    render(<SettingsIntegrations />);

    const link = screen.getByRole('link', { name: /back to job posting/i });
    expect(link).toHaveAttribute('href', '/recruit/jobs/abc/edit?step=publish');
  });

  it('shows the back-link even for users without integrations permission (recruiter)', () => {
    mockRole.current = 'recruiter';
    mockSearchParams.current = new URLSearchParams({
      returnTo: '/recruit/jobs/abc/edit?step=publish',
    });
    render(<SettingsIntegrations />);

    expect(screen.getByText(/you don't have permission/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to job posting/i })).toBeInTheDocument();
  });

  it('ignores an unsafe returnTo', () => {
    mockSearchParams.current = new URLSearchParams({ returnTo: 'https://evil.com' });
    render(<SettingsIntegrations />);

    expect(
      screen.queryByRole('link', { name: /back to job posting/i }),
    ).not.toBeInTheDocument();
  });
});

describe('SettingsIntegrations — auto-return on connect (PE-366)', () => {
  it('navigates back to returnTo after a successful connect', async () => {
    const user = userEvent.setup();
    mockSearchParams.current = new URLSearchParams({
      returnTo: '/recruit/jobs/abc/edit?step=publish',
    });
    render(<SettingsIntegrations />);

    await user.click(screen.getByRole('button', { name: 'connect-LINKEDIN' }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/recruit/jobs/abc/edit?step=publish');
    });
  });

  it('does not navigate when there is no returnTo', async () => {
    const user = userEvent.setup();
    render(<SettingsIntegrations />);

    await user.click(screen.getByRole('button', { name: 'connect-LINKEDIN' }));

    await waitFor(() => expect(mockOpenPopup).toHaveBeenCalled());
    expect(mockPush).not.toHaveBeenCalled();
  });
});
