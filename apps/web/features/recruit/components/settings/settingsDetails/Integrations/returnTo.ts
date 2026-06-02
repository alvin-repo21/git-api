/**
 * PE-366 — Open-redirect guard for the `returnTo` query param on the
 * Integrations page.
 *
 * `returnTo` is reflected into a navigable link and an automatic
 * `router.push` after a successful connect. To prevent an attacker-crafted
 * value from bouncing the user to an external origin, only same-origin
 * recruit paths are honoured: the value must start with `/recruit/` and must
 * not be protocol-relative (`//host`). Everything else returns null and the
 * page behaves as if no `returnTo` was supplied.
 */
export function safeReturnTo(value: string | null | undefined): string | null {
  if (!value) return null;
  if (value.startsWith('//')) return null; // protocol-relative → off-site
  if (!value.startsWith('/recruit/')) return null; // must be an internal recruit path
  // Reject path-traversal attempts (e.g. /recruit/../admin).
  if (value.includes('/..')) return null;
  return value;
}
