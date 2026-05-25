/**
 * PE-261 — useOAuthPopup.
 *
 * Opens a centred popup at the provider's authorize URL and resolves a
 * promise when the backend's `/callback` page postMessages the result.
 *
 * Security: the `MessageEvent.origin` is checked against the **API origin**
 * (derived from `NEXT_PUBLIC_API_BASE_URL`). The popup lives at the API
 * host (e.g. `dev-recruit-api.payezypro.co.uk/.../callback`), so the
 * sender's origin is the API origin — which is different from the UI's
 * origin in any setup where the API and UI are on separate subdomains.
 * (The previous implementation compared against `window.location.origin`
 * and silently dropped every real message in dev/prod — see PE-284 dev
 * verification.) Never use `'*'`.
 *
 * Failure modes:
 *   - Popup blocked (browser preference): rejects synchronously
 *   - User closes popup before callback fires: rejects ('popup_closed')
 *   - Backend callback says `status: 'ERROR'`: resolves with `error` set
 *
 * Caller is responsible for surfacing the resolved status via toast.
 */

'use client';

import { useCallback } from 'react';

export interface OAuthPopupResult {
  status: 'CONNECTED' | 'ERROR';
  providerKey: string;
  error: string | null;
}

interface PopupMessage {
  type: 'payezy-oauth-result';
  status: 'CONNECTED' | 'ERROR';
  providerKey?: string;
  error?: string | null;
}

function isPopupMessage(data: unknown): data is PopupMessage {
  if (data === null || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  return d['type'] === 'payezy-oauth-result' && (d['status'] === 'CONNECTED' || d['status'] === 'ERROR');
}

/**
 * Derive the API origin from `NEXT_PUBLIC_API_BASE_URL` so we can verify
 * the popup's postMessage came from the recruit-API host (where the OAuth
 * callback HTML is rendered) — not from `window.location.origin`, which
 * is the UI's host.
 *
 * Falls back to `window.location.origin` when the env is unset or holds a
 * relative path (e.g. local dev with `/api/v1` proxied to localhost:3001).
 */
function getApiOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!raw) return window.location.origin;
  try {
    return new URL(raw, window.location.origin).origin;
  } catch {
    return window.location.origin;
  }
}

export function useOAuthPopup() {
  return useCallback(async (authorizeUrl: string): Promise<OAuthPopupResult> => {
    if (typeof window === 'undefined') {
      throw new Error('OAuth popup can only be opened in a browser context');
    }

    // Centre the popup on the user's primary monitor.
    const width = 600;
    const height = 720;
    const left = Math.max(0, (window.screen.availWidth - width) / 2);
    const top = Math.max(0, (window.screen.availHeight - height) / 2);
    const features = `width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no,scrollbars=yes`;

    const popup = window.open(authorizeUrl, 'payezy-oauth', features);
    if (!popup) {
      throw new Error('Popup blocked — please allow popups for this site and try again.');
    }

    const apiOrigin = getApiOrigin();
    // PE-284 TEMP DIAG: surface what the listener is comparing so we can tell
    // whether NEXT_PUBLIC_API_BASE_URL made it into the bundle on Vercel.
    // Revert before merging the real fix verification.
    // eslint-disable-next-line no-console
    console.warn('[OAUTH POPUP DIAG] apiOrigin=', apiOrigin, 'windowOrigin=', window.location.origin, 'NEXT_PUBLIC_API_BASE_URL=', process.env.NEXT_PUBLIC_API_BASE_URL);

    return new Promise<OAuthPopupResult>((resolve, reject) => {
      const onMessage = (e: MessageEvent): void => {
        // eslint-disable-next-line no-console
        console.warn('[OAUTH POPUP DIAG] message received', { eOrigin: e.origin, eData: e.data, apiOrigin, windowOrigin: window.location.origin });
        // Strict origin check — accept messages from the API host (where
        // the OAuth callback page is rendered) AND from window.origin
        // (for setups where API and UI share the same host).
        if (e.origin !== apiOrigin && e.origin !== window.location.origin) {
          // eslint-disable-next-line no-console
          console.warn('[OAUTH POPUP DIAG] REJECTED: origin mismatch');
          return;
        }
        if (!isPopupMessage(e.data)) {
          // eslint-disable-next-line no-console
          console.warn('[OAUTH POPUP DIAG] REJECTED: shape mismatch');
          return;
        }
        cleanup();
        resolve({
          status: e.data.status,
          providerKey: e.data.providerKey ?? '',
          error: e.data.error ?? null,
        });
      };

      const closeWatcher = window.setInterval(() => {
        if (popup.closed) {
          cleanup();
          reject(new Error('Popup closed before completion'));
        }
      }, 500);

      const cleanup = (): void => {
        window.removeEventListener('message', onMessage);
        window.clearInterval(closeWatcher);
      };

      window.addEventListener('message', onMessage);
    });
  }, []);
}
