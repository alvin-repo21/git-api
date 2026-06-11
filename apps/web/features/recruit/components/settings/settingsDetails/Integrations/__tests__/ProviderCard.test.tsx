/**
 * PE-261 — ProviderCard tests.
 *
 * Covers the CTA toggle logic + status-driven accent border + permission-
 * gated controls. Jira AC: "Token expiry surfaces as Expired badge with
 * Reconnect CTA" is asserted directly.
 */

import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ProviderListItem } from '@payezy/contracts';

import ProviderCard from '../ProviderCard';

// ProviderCard calls useRouter() for the "View activity" deep-link. jsdom has
// no Next App Router mounted, so stub next/navigation (otherwise every render
// throws "invariant expected app router to be mounted").
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
}));

function makeItem(overrides: Partial<ProviderListItem> = {}): ProviderListItem {
  return {
    key: 'LINKEDIN',
    category: 'JOB_BOARD',
    displayName: 'LinkedIn',
    description: 'Publish jobs to LinkedIn and import applications.',
    iconUrl: '/icons/integrations/linkedin.svg',
    enabled: true,
    status: 'NOT_CONNECTED',
    ...overrides,
  };
}

const NOOP = () => {};

describe('ProviderCard CTA logic', () => {
  it('CONNECTED → Configure button + overflow menu', () => {
    const onConfigure = vi.fn();
    render(
      <ProviderCard
        item={makeItem({ status: 'CONNECTED' })}
        canManage={true}
        onConnect={NOOP}
        onConfigure={onConfigure}
        onDisconnect={NOOP}
      />,
    );
    const btn = screen.getByRole('button', { name: /configure/i });
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    expect(onConfigure).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: /more actions/i })).toBeInTheDocument();
  });

  it('CONNECTED (non-derived) → shows "Connected as {accountLabel}" (PE-286)', () => {
    render(
      <ProviderCard
        item={makeItem({
          key: 'ICLOUD_CALENDAR',
          category: 'CALENDAR',
          displayName: 'Apple iCloud Calendar',
          status: 'CONNECTED',
          accountLabel: 'recruiter@icloud.com',
        })}
        canManage={true}
        onConnect={NOOP}
        onConfigure={NOOP}
        onDisconnect={NOOP}
      />,
    );
    expect(screen.getByText(/Connected as recruiter@icloud\.com/i)).toBeInTheDocument();
  });

  it('EXPIRED → Reconnect button (Jira AC)', () => {
    const onConnect = vi.fn();
    render(
      <ProviderCard
        item={makeItem({ status: 'EXPIRED' })}
        canManage={true}
        onConnect={onConnect}
        onConfigure={NOOP}
        onDisconnect={NOOP}
      />,
    );
    const btn = screen.getByRole('button', { name: /reconnect/i });
    fireEvent.click(btn);
    expect(onConnect).toHaveBeenCalledOnce();
  });

  it('ERROR + REVOKED → Reconnect', () => {
    for (const status of ['ERROR', 'REVOKED'] as const) {
      const { unmount } = render(
        <ProviderCard
          item={makeItem({ status })}
          canManage={true}
          onConnect={NOOP}
          onConfigure={NOOP}
          onDisconnect={NOOP}
        />,
      );
      expect(screen.getByRole('button', { name: /reconnect/i })).toBeInTheDocument();
      unmount();
    }
  });

  it('NOT_CONNECTED + enabled → Connect', () => {
    const onConnect = vi.fn();
    render(
      <ProviderCard
        item={makeItem({ status: 'NOT_CONNECTED', enabled: true })}
        canManage={true}
        onConnect={onConnect}
        onConfigure={NOOP}
        onDisconnect={NOOP}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /^connect$/i }));
    expect(onConnect).toHaveBeenCalledOnce();
  });

  it('NOT_CONNECTED + disabled → Coming soon (disabled button)', () => {
    render(
      <ProviderCard
        item={makeItem({ status: 'NOT_CONNECTED', enabled: false })}
        canManage={true}
        onConnect={NOOP}
        onConfigure={NOOP}
        onDisconnect={NOOP}
      />,
    );
    const btn = screen.getByRole('button', { name: /coming soon/i });
    expect(btn).toBeDisabled();
  });

  it('canManage=false hides every action button + overflow menu', () => {
    render(
      <ProviderCard
        item={makeItem({ status: 'CONNECTED' })}
        canManage={false}
        onConnect={NOOP}
        onConfigure={NOOP}
        onDisconnect={NOOP}
      />,
    );
    expect(screen.queryByRole('button', { name: /configure/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /more actions/i })).toBeNull();
  });

  it('renders the status badge with the right label', () => {
    render(
      <ProviderCard
        item={makeItem({ status: 'EXPIRED' })}
        canManage={true}
        onConnect={NOOP}
        onConfigure={NOOP}
        onDisconnect={NOOP}
      />,
    );
    expect(screen.getByText('Expired')).toBeInTheDocument();
  });

  it('renders usage stat chip + last sync chip when connected', () => {
    render(
      <ProviderCard
        item={makeItem({
          status: 'CONNECTED',
          statLabel: '3 jobs posted',
          lastSyncAt: '2026-02-25T12:00:00Z',
        })}
        canManage={true}
        onConnect={NOOP}
        onConfigure={NOOP}
        onDisconnect={NOOP}
      />,
    );
    expect(screen.getByText('3 jobs posted')).toBeInTheDocument();
    expect(screen.getByText(/25 feb/i)).toBeInTheDocument();
  });
});

describe('ProviderCard — derived provider (PE-287 Google Meet)', () => {
  function meetItem(overrides: Partial<ProviderListItem> = {}): ProviderListItem {
    return makeItem({
      key: 'GOOGLE_MEET',
      category: 'VIDEO',
      displayName: 'Google Meet',
      derivedFrom: 'GOOGLE_CALENDAR',
      ...overrides,
    });
  }

  it('NOT_CONNECTED → shows Connect (routes to source via parent), no overflow', () => {
    const onConnect = vi.fn();
    render(
      <ProviderCard
        item={meetItem({ status: 'NOT_CONNECTED' })}
        canManage={true}
        onConnect={onConnect}
        onConfigure={NOOP}
        onDisconnect={NOOP}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /^connect$/i }));
    expect(onConnect).toHaveBeenCalledOnce();
    // Derived cards never offer the overflow/disconnect menu.
    expect(screen.queryByRole('button', { name: /more actions/i })).toBeNull();
  });

  it('CONNECTED → shows "via Google Calendar" label, no Configure, no Disconnect', () => {
    render(
      <ProviderCard
        item={meetItem({ status: 'CONNECTED', accountLabel: 'via Google Calendar' })}
        canManage={true}
        onConnect={NOOP}
        onConfigure={NOOP}
        onDisconnect={NOOP}
      />,
    );
    expect(screen.getByText('via Google Calendar')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /configure/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /more actions/i })).toBeNull();
  });
});
