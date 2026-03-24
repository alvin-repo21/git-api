import { MongoAbility } from '@casl/ability'

/**
 * All possible actions across every PayEzy module.
 * This is a closed set — API rejects unknown permission keys before any DB write.
 */
export type Action =
  | 'read'
  | 'create'
  | 'update'
  | 'delete'
  | 'manage'
  | 'publish'
  | 'approve'
  | 'submit'
  | 'export'
  | 'schedule'
  | 'verify'
  | 'send'
  | 'cancel'
  | 'withdraw'
  | 'scorecard'

/**
 * All domain subjects across every PayEzy module.
 * 'all' is the CASL wildcard — used only for Company Admin and cannot().
 */
export type Subject =
  | 'JobPosting'
  | 'Candidate'
  | 'Application'
  | 'Interview'
  | 'Offer'
  | 'Employee'
  | 'Payrun'
  | 'Rota'
  | 'Onboarding'
  | 'Analytics'
  | 'all'

/** Typed CASL ability used throughout the PayEzy platform (backend + frontend). */
export type AppAbility = MongoAbility<[Action, Subject]>

/**
 * Per-tenant permission configuration shape.
 * Structure: { [module]: { [role]: string[] } }
 *
 * Example: { recruit: { admin: ['recruit:job_posting:create', ...] } }
 */
export type PermissionConfig = Record<string, Record<string, string[]>>
