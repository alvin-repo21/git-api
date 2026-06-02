/**
 * Session-cookie utilities.
 *
 * `has_session` is the non-HttpOnly indicator cookie the Next.js middleware
 * gates protected routes on. It sits alongside the real HttpOnly refresh
 * token but is the only signal the middleware (and client) can read directly.
 */

/**
 * Delete the `has_session` indicator so the middleware gate agrees with
 * reality (no lingering "logged in" signal after logout or a failed refresh).
 *
 * The auth-service sets the cookie on the registrable domain (e.g.
 * `.payezypro.co.uk`), which a host-only `document.cookie` delete won't
 * remove — so we also clear each parent-domain variant of the current host.
 * On localhost the cookie is host-only (set by LoginPage), covered by the
 * first clear. Browsers reject a delete targeting a public suffix
 * (e.g. `.co.uk`), so those iterations are harmless no-ops.
 */
export function clearSessionIndicator(): void {
  const expire = 'has_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;';
  document.cookie = expire;
  const parts = window.location.hostname.split('.');
  for (let i = 0; i < parts.length - 1; i++) {
    document.cookie = `${expire} domain=.${parts.slice(i).join('.')};`;
  }
}
