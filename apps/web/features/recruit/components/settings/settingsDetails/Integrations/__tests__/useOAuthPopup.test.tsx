/**
 * PE-261 — useOAuthPopup tests.
 *
 * Covers Jira AC "OAuth state survives popup round-trip and rejects
 * tampered/stale state" on the UI side — the state itself is verified by
 * the backend; the UI's job is to listen with a strict origin filter and
 * surface the result.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';

import { useOAuthPopup } from '../useOAuthPopup';

interface FakePopup {
  closed: boolean;
}

describe('useOAuthPopup', () => {
  let fakePopup: FakePopup;
  let openSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fakePopup = { closed: false };
    openSpy = vi.fn().mockReturnValue(fakePopup);
    vi.stubGlobal('open', openSpy);
    // jsdom doesn't define screen reliably for every test — stub it.
    Object.defineProperty(window, 'screen', {
      value: { availWidth: 1280, availHeight: 1024 },
      configurable: true,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('resolves CONNECTED when the popup posts a cross-subdomain API-origin success message', async () => {
    // PE-284 fix: popup lives at the API host (e.g. dev-recruit-api.payezypro.co.uk)
    // and its postMessage carries the API origin, not window.location.origin.
    // The listener must accept it because NEXT_PUBLIC_API_BASE_URL points to that host.
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', 'https://dev-recruit-api.payezypro.co.uk');
    const { result } = renderHook(() => useOAuthPopup());
    let resolved: unknown;
    act(() => {
      void result.current('https://prov.test/authorize?state=xyz').then((r) => {
        resolved = r;
      });
    });
    await waitFor(() => expect(openSpy).toHaveBeenCalledOnce());

    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', {
          origin: 'https://dev-recruit-api.payezypro.co.uk',
          data: { type: 'payezy-oauth-result', status: 'CONNECTED', providerKey: 'GOOGLE_CALENDAR' },
        }),
      );
    });

    await waitFor(() => expect(resolved).toBeDefined());
    expect(resolved).toEqual({ status: 'CONNECTED', providerKey: 'GOOGLE_CALENDAR', error: null });
  });

  it('resolves CONNECTED when the popup posts a same-origin success message', async () => {
    const { result } = renderHook(() => useOAuthPopup());
    let resolved: unknown;
    act(() => {
      void result.current('https://prov.test/authorize?state=xyz').then((r) => {
        resolved = r;
      });
    });
    await waitFor(() => expect(openSpy).toHaveBeenCalledOnce());

    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', {
          origin: window.location.origin,
          data: { type: 'payezy-oauth-result', status: 'CONNECTED', providerKey: 'LINKEDIN' },
        }),
      );
    });

    await waitFor(() => expect(resolved).toBeDefined());
    expect(resolved).toEqual({ status: 'CONNECTED', providerKey: 'LINKEDIN', error: null });
  });

  it('ignores messages from a different origin', async () => {
    const { result } = renderHook(() => useOAuthPopup());
    let resolved: unknown;
    let rejected: unknown;
    act(() => {
      void result.current('https://prov.test/authorize?state=xyz').then(
        (r) => {
          resolved = r;
        },
        (e) => {
          rejected = e;
        },
      );
    });

    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', {
          origin: 'https://evil.example.com',
          data: { type: 'payezy-oauth-result', status: 'CONNECTED', providerKey: 'LINKEDIN' },
        }),
      );
    });

    // Nothing should resolve yet — give it a tick to be sure.
    await new Promise((r) => setTimeout(r, 50));
    expect(resolved).toBeUndefined();
    expect(rejected).toBeUndefined();
  });

  it('ignores messages with the wrong shape', async () => {
    const { result } = renderHook(() => useOAuthPopup());
    let resolved: unknown;
    act(() => {
      void result.current('https://prov.test/authorize?state=xyz').then((r) => {
        resolved = r;
      });
    });

    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', {
          origin: window.location.origin,
          data: { type: 'something-else' },
        }),
      );
    });

    await new Promise((r) => setTimeout(r, 50));
    expect(resolved).toBeUndefined();
  });

  it('resolves ERROR when the popup posts a same-origin failure message', async () => {
    const { result } = renderHook(() => useOAuthPopup());
    let resolved: unknown;
    act(() => {
      void result.current('https://prov.test/authorize?state=xyz').then((r) => {
        resolved = r;
      });
    });

    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', {
          origin: window.location.origin,
          data: {
            type: 'payezy-oauth-result',
            status: 'ERROR',
            providerKey: 'LINKEDIN',
            error: 'state_stale',
          },
        }),
      );
    });

    await waitFor(() => expect(resolved).toBeDefined());
    expect(resolved).toEqual({ status: 'ERROR', providerKey: 'LINKEDIN', error: 'state_stale' });
  });

  it('rejects with a clear message when window.open returns null (popup blocked)', async () => {
    vi.stubGlobal('open', vi.fn().mockReturnValue(null));
    const { result } = renderHook(() => useOAuthPopup());
    await expect(result.current('https://prov.test/authorize?state=xyz')).rejects.toThrow(
      /popup blocked/i,
    );
  });
});
