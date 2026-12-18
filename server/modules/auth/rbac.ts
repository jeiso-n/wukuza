export const PERMISSIONS = {
  PROFILE_READ: 'profile:read',
  PROFILE_UPDATE: 'profile:update',
  ONBOARDING_READ: 'onboarding:read',
  ONBOARDING_UPDATE: 'onboarding:update',
  USERS_READ: 'users:read',
  USERS_MANAGE: 'users:manage',
  CONTENT_MANAGE: 'content:manage',
  COUNTRY_VERIFY: 'country:verify',
  ADMIN_ALL: 'admin:all',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_CODES = {
  USER: 'user',
  MENTOR: 'mentor',
  CONTENT_MANAGER: 'content_manager',
  COUNTRY_VERIFIER: 'country_verifier',
  ADMIN: 'admin',
} as const;

export type RoleCode = (typeof ROLE_CODES)[keyof typeof ROLE_CODES];

export function hasPermission(granted: readonly string[], required: string): boolean {
  return granted.includes(required) || granted.includes(PERMISSIONS.ADMIN_ALL);
}
