/**
 * PE-264 — Unit tests: LinkedInBoardRow
 *
 * Covers the four states the row renders for, based on the live integration
 * status returned by useIntegrationsOverview:
 *   - CONNECTED       → enabled chip + "Connected as {accountLabel}" badge
 *   - NOT_CONNECTED   → disabled chip + "Connect LinkedIn to enable" deep link
 *   - EXPIRED         → disabled chip + "Reconnect to enable" deep link
 *   - REVOKED         → disabled chip + "Reconnect to enable" deep link
 *
 * Plus toggle behaviour: clicking the chip while CONNECTED calls onToggle;
 * clicking the disabled chip in any other state is a no-op.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { LinkedInBoardRow } from '../steps/LinkedInBoardRow';

// Mocked at module scope; each test overrides the resolved status via `mockStatus`.
let mockStatus: string = 'NOT_CONNECTED';
let mockAccountLabel: string | undefined;
vi.mock('../../../../hooks/useIntegrationsOverview', () => ({
  useIntegrationsOverview: () => ({
    data: {
      byCategory: {
        JOB_BOARD: [
          {
            key: 'LINKEDIN',
            category: 'JOB_BOARD',
            displayName: 'LinkedIn',
            description: '',
            iconUrl: '',
            enabled: true,
            status: mockStatus,
            ...(mockAccountLabel ? { accountLabel: mockAccountLabel } : {}),
          },
        ],
      },
      summary: { connected: 0, available: 0, syncErrors: 0, lastSyncAt: null },
    },
  }),
}));

// next/link renders as plain <a> so the test can inspect href.
vi.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock('lucide-react', () => ({
  ExternalLink: () => <span />,
}));

beforeEach(() => {
  mockStatus = 'NOT_CONNECTED';
  mockAccountLabel = undefined;
});

describe('LinkedInBoardRow — CONNECTED', () => {
  it('renders an enabled chip with the connected account label', () => {
    mockStatus = 'CONNECTED';
    mockAccountLabel = 'Jane Doe';
    render(<LinkedInBoardRow selected={false} onToggle={() => undefined} />);

    const chip = screen.getByRole('button', { name: 'LinkedIn' });
    expect(chip).not.toBeDisabled();
    expect(screen.getByText(/Connected as Jane Doe/)).toBeInTheDocument();
  });

  it('falls back to "Connected" without name when accountLabel is missing', () => {
    mockStatus = 'CONNECTED';
    mockAccountLabel = undefined;
    render(<LinkedInBoardRow selected={false} onToggle={() => undefined} />);

    expect(screen.getByText('Connected')).toBeInTheDocument();
  });

  it('shows the selected styling when selected is true', () => {
    mockStatus = 'CONNECTED';
    mockAccountLabel = 'X';
    render(<LinkedInBoardRow selected={true} onToggle={() => undefined} />);

    const chip = screen.getByRole('button', { name: 'LinkedIn' });
    expect(chip.className).toContain('border-primary');
  });

  it('calls onToggle when the chip is clicked', async () => {
    mockStatus = 'CONNECTED';
    mockAccountLabel = 'X';
    const onToggle = vi.fn();
    const user = userEvent.setup();
    render(<LinkedInBoardRow selected={false} onToggle={onToggle} />);

    await user.click(screen.getByRole('button', { name: 'LinkedIn' }));

    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});

describe('LinkedInBoardRow — NOT_CONNECTED', () => {
  it('renders a disabled chip and the "Connect LinkedIn to enable" deep link', () => {
    mockStatus = 'NOT_CONNECTED';
    render(<LinkedInBoardRow selected={false} onToggle={() => undefined} />);

    const chip = screen.getByRole('button', { name: 'LinkedIn' });
    expect(chip).toBeDisabled();
    const link = screen.getByRole('link', { name: /Connect LinkedIn to enable/ });
    expect(link).toHaveAttribute(
      'href',
      '/recruit/settings/integrations?provider=LINKEDIN',
    );
  });

  it('does NOT call onToggle when the disabled chip is clicked', async () => {
    mockStatus = 'NOT_CONNECTED';
    const onToggle = vi.fn();
    const user = userEvent.setup();
    render(<LinkedInBoardRow selected={false} onToggle={onToggle} />);

    await user.click(screen.getByRole('button', { name: 'LinkedIn' }));

    expect(onToggle).not.toHaveBeenCalled();
  });
});

describe('LinkedInBoardRow — EXPIRED / REVOKED / ERROR', () => {
  it.each(['EXPIRED', 'REVOKED', 'ERROR'])(
    'renders "Reconnect to enable" for status=%s',
    (status) => {
      mockStatus = status;
      render(<LinkedInBoardRow selected={false} onToggle={() => undefined} />);

      const chip = screen.getByRole('button', { name: 'LinkedIn' });
      expect(chip).toBeDisabled();
      expect(
        screen.getByRole('link', { name: /Reconnect to enable/ }),
      ).toBeInTheDocument();
    },
  );
});

describe('LinkedInBoardRow — onConnect (PE-366)', () => {
  it('renders the CTA as a button (no deep-link) and calls onConnect when provided', async () => {
    mockStatus = 'NOT_CONNECTED';
    const onConnect = vi.fn();
    const user = userEvent.setup();
    render(
      <LinkedInBoardRow selected={false} onToggle={() => undefined} onConnect={onConnect} />,
    );

    // With a handler, the CTA must not be an <a> deep-link anymore.
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Connect LinkedIn to enable/ }));
    expect(onConnect).toHaveBeenCalledTimes(1);
  });

  it('calls onConnect for reconnect states too (EXPIRED)', async () => {
    mockStatus = 'EXPIRED';
    const onConnect = vi.fn();
    const user = userEvent.setup();
    render(
      <LinkedInBoardRow selected={false} onToggle={() => undefined} onConnect={onConnect} />,
    );

    await user.click(screen.getByRole('button', { name: /Reconnect to enable/ }));
    expect(onConnect).toHaveBeenCalledTimes(1);
  });
});
