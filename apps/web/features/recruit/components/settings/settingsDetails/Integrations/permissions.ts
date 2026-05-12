/**
 * PE-261 — Permission helpers for the Integrations page.
 *
 * Mirrors the PE-260 backfill in core.role_permissions:
 *   - admin   → recruit:integrations:read + :manage
 *   - manager → recruit:integrations:read only
 *   - recruiter, hiring_manager, viewer → neither
 *
 * Verified live on dev 2026-05-11: a recruiter-role JWT gets 403 on every
 * endpoint, including read routes.
 *
 * isCompanyAdmin overrides both checks — company admins get all roles
 * implicitly across every module.
 */

export function hasIntegrationsRead(role: string | null, isCompanyAdmin: boolean): boolean {
  if (isCompanyAdmin) return true;
  return role === 'admin' || role === 'manager';
}

export function hasIntegrationsManage(role: string | null, isCompanyAdmin: boolean): boolean {
  if (isCompanyAdmin) return true;
  return role === 'admin';
}
