/**
 * PE-262 — IntegrationEventsPage tests.
 *
 * Covers permission gate (admin / non-admin), empty state, error state, and
 * data path with row → drawer toggle. Uses the same TanStack Query + nuqs
 * test pattern as existing recruit page tests.
 */

import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import React from 'react';

import IntegrationEventsPage from '../IntegrationEventsPage';
import * as eventsHook from '../../../../../../hooks/useIntegrationEvents';
import { useAuthStore } from '../../../../../../stores/authStore';
import type { IntegrationEventsListResponse } from '@payezy/contracts';

// ProviderCard imports next/navigation's useRouter — but the page itself
// doesn't; we mock it for safety in case nuqs internals reach for it.
vi.mock('next/navigation', async () => {
  return {
    useRouter: () => ({
      push: vi.fn(),
      replace: vi.fn(),
      back: vi.fn(),
      forward: vi.fn(),
      refresh: vi.fn(),
      prefetch: vi.fn(),
    }),
    useSearchParams: () => new URLSearchParams(),
    usePathname: () => '/recruit/settings/integrations/events',
  };
});

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0, staleTime: 0 } },
  });
  return render(
    React.createElement(
      QueryClientProvider,
      { client },
      React.createElement(
        NuqsTestingAdapter,
        null,
        React.createElement(IntegrationEventsPage),
      ),
    ),
  );
}

function setAdmin(): void {
  useAuthStore.setState({
    activeTenantId: 't-1',
    activeRole: { module: 'recruit', role: 'admin' },
    isCompanyAdmin: false,
  });
}

function setManager(): void {
  useAuthStore.setState({
    activeTenantId: 't-1',
    activeRole: { module: 'recruit', role: 'manager' },
    isCompanyAdmin: false,
  });
}

function mockEventsResponse(data: IntegrationEventsListResponse): void {
  vi.spyOn(eventsHook, 'useIntegrationEvents').mockReturnValue({
    data,
    isSuccess: true,
    isError: false,
    isLoading: false,
    error: null,
  } as unknown as ReturnType<typeof eventsHook.useIntegrationEvents>);
}

afterEach(() => {
  vi.restoreAllMocks();
  useAuthStore.setState({ activeTenantId: null, activeRole: null, isCompanyAdmin: false });
});

describe('IntegrationEventsPage (PE-262)', () => {
  describe('permission gate', () => {
    it('shows the no-permission state for a manager', () => {
      setManager();
      renderPage();
      expect(screen.getByText(/admin access required/i)).toBeInTheDocument();
    });

    it('shows the no-permission state for a recruiter', () => {
      useAuthStore.setState({
        activeTenantId: 't-1',
        activeRole: { module: 'recruit', role: 'recruiter' },
        isCompanyAdmin: false,
      });
      renderPage();
      expect(screen.getByText(/admin access required/i)).toBeInTheDocument();
    });

    it('admins can see the page', () => {
      setAdmin();
      mockEventsResponse({ events: [], total: 0, limit: 50, offset: 0 });
      renderPage();
      expect(screen.getByRole('heading', { name: /integration events/i })).toBeInTheDocument();
    });
  });

  describe('admin path — content states', () => {
    beforeEach(setAdmin);

    it('renders the empty state when no events exist', () => {
      mockEventsResponse({ events: [], total: 0, limit: 50, offset: 0 });
      renderPage();
      expect(screen.getByText(/no integration activity yet/i)).toBeInTheDocument();
    });

    it('opens the drawer when a row is clicked', () => {
      mockEventsResponse({
        events: [
          {
            id: 'evt-1',
            tenantIntegrationId: 'int-1',
            provider: 'LINKEDIN',
            direction: 'OUTBOUND',
            eventType: 'oauth.refresh.success',
            status: 'SUCCESS',
            createdAt: '2026-05-11T12:00:00.000Z',
          },
        ],
        total: 1,
        limit: 50,
        offset: 0,
      });
      renderPage();
      const eventTypeCell = screen.getByText('oauth.refresh.success');
      const row = eventTypeCell.closest('tr');
      expect(row).not.toBeNull();
      fireEvent.click(row!);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('shows an error state on 403', () => {
      vi.spyOn(eventsHook, 'useIntegrationEvents').mockReturnValue({
        data: undefined,
        isSuccess: false,
        isError: true,
        isLoading: false,
        error: { statusCode: 403 },
      } as unknown as ReturnType<typeof eventsHook.useIntegrationEvents>);
      renderPage();
      expect(screen.getByText(/permission to view integration events/i)).toBeInTheDocument();
    });
  });
});
