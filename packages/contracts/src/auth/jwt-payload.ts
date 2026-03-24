/**
 * JWT payload shape — matches CLAUDE.md spec (March 2026 revision).
 *
 * The JWT carries fully resolved context so downstream services need
 * zero extra DB calls per request.
 */
export interface JwtPayload {
  /** User ID (auth.users.id in Platform DB). */
  sub: string
  /** Currently active tenant. */
  activeTenantId: string
  /** Currently active branch — injected into every Drizzle WHERE clause. */
  activeBranchId: string
  /** Currently active module + role for CASL ability building. */
  activeRole: { module: string; role: string }
  /** All tenants the user belongs to (for client-side tenant switcher). */
  tenants: Array<{ id: string; name: string }>
  /** All branches in the active tenant the user can access. */
  branches: Array<{ id: string; name: string; isPrimary: boolean; accessType: string }>
  /** All module→role mappings in the active tenant (for client-side module switcher). */
  moduleRoles: Record<string, string>
  /** Bypasses CASL entirely — checked first before any role/permission logic. */
  isCompanyAdmin: boolean
  /** JWT ID — used for revocation tracking via Redis SISMEMBER. */
  jti: string
  /** Issued-at timestamp (seconds since epoch). */
  iat: number
  /** Expiration timestamp (seconds since epoch). 15-minute TTL. */
  exp: number
}
