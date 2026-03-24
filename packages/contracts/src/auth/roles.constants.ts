/**
 * Closed sets of available roles per module.
 * Tenants cannot invent roles — they can only assign from these lists.
 * Role assignment validation rejects any value not present here.
 */

export const RECRUIT_ROLES = {
  ADMIN: 'admin',
  RECRUITER: 'recruiter',
  HIRING_MANAGER: 'hiring_manager',
  VIEWER: 'viewer',
} as const

export const HR_ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  VIEWER: 'viewer',
} as const

export const PAYROLL_ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  VIEWER: 'viewer',
} as const

export const ROTA_ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  STAFF: 'staff',
  VIEWER: 'viewer',
} as const

export const ONBOARD_ROLES = {
  ADMIN: 'admin',
  COORDINATOR: 'coordinator',
  VIEWER: 'viewer',
} as const

export type RecruitRole = (typeof RECRUIT_ROLES)[keyof typeof RECRUIT_ROLES]
export type HrRole = (typeof HR_ROLES)[keyof typeof HR_ROLES]
export type PayrollRole = (typeof PAYROLL_ROLES)[keyof typeof PAYROLL_ROLES]
export type RotaRole = (typeof ROTA_ROLES)[keyof typeof ROTA_ROLES]
export type OnboardRole = (typeof ONBOARD_ROLES)[keyof typeof ONBOARD_ROLES]
