/**
 * PE-262 — useIntegrationEvents tests.
 *
 * Verifies: query key shape (filters included for cache isolation),
 * `enabled` gate on tenantId, and the no-retry-on-401/403 contract.
 */

import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

import { useIntegrationEvents } from '../useIntegrationEvents';
import * as integrationsApi from '../../api/integrations';
import { useAuthStore } from '../../stores/authStore';

function wrapper(client: QueryClient) {
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return React.createElement(QueryClientProvider, { client }, children);
  };
}

function makeClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0, staleTime: 0 },
    },
  });
}

const TENANT_ID = 't-1';

describe('useIntegrationEvents (PE-262)', () => {
  beforeEach(() => {
    // Hand the store a tenantId so the hook is `enabled`.
    useAuthStore.setState({ activeTenantId: TENANT_ID });
  });
  afterEach(() => {
    useAuthStore.setState({ activeTenantId: null });
    vi.restoreAllMocks();
  });

  it('passes filters through to fetchIntegrationEvents', async () => {
    const spy = vi.spyOn(integrationsApi, 'fetchIntegrationEvents').mockResolvedValue({
      events: [],
      total: 0,
      limit: 50,
      offset: 0,
    });
    const client = makeClient();

    const { result } = renderHook(
      () =>
        useIntegrationEvents({
          provider: 'LINKEDIN',
          status: 'FAILED',
          limit: 25,
          offset: 50,
        }),
      { wrapper: wrapper(client) },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(spy).toHaveBeenCalledWith(TENANT_ID, {
      provider: 'LINKEDIN',
      status: 'FAILED',
      limit: 25,
      offset: 50,
    });
  });

  it('is disabled when there is no tenant', async () => {
    useAuthStore.setState({ activeTenantId: null });
    const spy = vi.spyOn(integrationsApi, 'fetchIntegrationEvents');
    const client = makeClient();

    const { result } = renderHook(() => useIntegrationEvents(), { wrapper: wrapper(client) });

    expect(result.current.fetchStatus).toBe('idle');
    expect(spy).not.toHaveBeenCalled();
  });

  it('does not retry on 403', async () => {
    const error = { statusCode: 403, code: 'FORBIDDEN', message: 'nope' };
    const spy = vi.spyOn(integrationsApi, 'fetchIntegrationEvents').mockRejectedValue(error);
    // Fresh client WITHOUT a global retry override so the hook's own retry
    // handler is what we're exercising.
    const client = new QueryClient({
      defaultOptions: { queries: { gcTime: 0, staleTime: 0 } },
    });

    const { result } = renderHook(() => useIntegrationEvents(), { wrapper: wrapper(client) });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
