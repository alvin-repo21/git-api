import { AbilityBuilder, createMongoAbility } from '@casl/ability'

import { Action, AppAbility, PermissionConfig, Subject } from './ability.types'

/** Maps the raw subject string from a permission key to a typed Subject. */
const SUBJECT_MAP: Readonly<Record<string, Subject>> = {
  job_posting: 'JobPosting',
  job: 'JobPosting', // short form used in default permission descriptions
  candidate: 'Candidate',
  application: 'Application',
  interview: 'Interview',
  offer: 'Offer',
  employee: 'Employee',
  payrun: 'Payrun',
  rota: 'Rota',
  onboarding: 'Onboarding',
  analytics: 'Analytics',
}

const VALID_ACTIONS = new Set<Action>([
  'read',
  'create',
  'update',
  'delete',
  'manage',
  'publish',
  'approve',
  'submit',
  'export',
  'schedule',
  'verify',
  'send',
  'cancel',
  'withdraw',
  'scorecard',
])

/**
 * Parses a permission key into a typed { action, subject } pair.
 *
 * Handles both formats:
 *   'action:subject'          — e.g. 'read:JobPosting'
 *   'module:subject:action'   — e.g. 'recruit:job_posting:create'
 *
 * Returns null for unrecognised keys — callers skip them silently.
 * Unknown keys should never reach here because the API validates at write time.
 */
export function parsePermissionKey(key: string): { action: Action; subject: Subject } | null {
  const parts = key.split(':')

  let actionStr: string
  let subjectStr: string

  if (parts.length === 3) {
    subjectStr = parts[1] ?? ''
    actionStr = parts[2] ?? ''
  } else if (parts.length === 2) {
    actionStr = parts[0] ?? ''
    subjectStr = parts[1] ?? ''
  } else {
    return null
  }

  const subject = SUBJECT_MAP[subjectStr]
  if (!subject) return null

  if (!VALID_ACTIONS.has(actionStr as Action)) return null

  return { action: actionStr as Action, subject }
}

/**
 * Core permission resolution function. Runs on backend (PermissionGuard) and
 * can also run on the frontend (server components).
 *
 * Steps:
 *  1. Company Admin short-circuit → can('manage', 'all')
 *  2. Role lookup — no role → cannot('manage', 'all')
 *  3. Permission key resolution from permissionConfig[module][role]
 *  4. Build abilities from parsed keys
 */
export function buildAbilityForModule(
  module: string,
  tenantContext: { role: string; isCompanyAdmin: boolean },
  permissionConfig: PermissionConfig,
): AppAbility {
  const { can, cannot, build } = new AbilityBuilder<AppAbility>(createMongoAbility)

  // Step 1 — Company Admin always has full access. Non-configurable.
  if (tenantContext.isCompanyAdmin) {
    can('manage', 'all')
    return build()
  }

  // Step 2 — No module config or no role → deny everything.
  const moduleConfig = permissionConfig[module]
  if (!moduleConfig) {
    cannot('manage', 'all')
    return build()
  }

  const permissions = moduleConfig[tenantContext.role]
  if (!permissions || permissions.length === 0) {
    cannot('manage', 'all')
    return build()
  }

  // Steps 3 & 4 — Parse each permission key and build the ability.
  for (const key of permissions) {
    const parsed = parsePermissionKey(key)
    if (parsed) {
      can(parsed.action, parsed.subject)
    }
  }

  return build()
}
