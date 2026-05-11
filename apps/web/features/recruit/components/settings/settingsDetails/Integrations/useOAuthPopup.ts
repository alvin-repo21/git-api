/**
 * PE-261 — useOAuthPopup.
 *
 * Opens a centred popup at the provider's authorize URL and resolves a
 * promise when the backend's `/callback` page postMessages the result.
 *
 * Security: the `MessageEvent.origin` is checked against
 * `window.location.origin` — backend renders the callback HTML with
 * `targetOrigin = frontendUrl`, so messages from the popup will carry the
 * UI's own origin. Anything else is ignored. Never use `'*'`.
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

    return new Promise<OAuthPopupResult>((resolve, reject) => {
      const onMessage = (e: MessageEvent): void => {
        // Strict origin check — the backend's callback HTML posts to
        // frontendUrl's origin, which IS our window.origin in production
        // (same UI domain). In dev with cross-origin setups, the backend
        // must match the UI's NEXT_PUBLIC_API_BASE_URL config side.
        if (e.origin !== window.location.origin) return;
        if (!isPopupMessage(e.data)) return;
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
