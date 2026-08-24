import { PERMISSIONS, ROLE_KEYS } from '@timeflow/types'
import type { PermissionKey, RoleKey } from '@timeflow/types'

export const ALL_PERMISSIONS: PermissionKey[] = [...PERMISSIONS]

const READ_ONLY: PermissionKey[] = [
  'calendar:read',
  'event:read',
  'people:read',
  'location:read',
  'availability:read',
  'meeting-request:read'
]

/**
 * Mapa padrão papel → permissões usado pela UI para esconder/mostrar ações.
 * A autorização efetiva é sempre validada no servidor.
 */
export const DEFAULT_ROLE_PERMISSIONS: Record<RoleKey, PermissionKey[]> = {
  SUPER_ADMIN: [...ALL_PERMISSIONS],
  ADMIN: [...ALL_PERMISSIONS],
  SECRETARY: [
    'calendar:read',
    'calendar:create',
    'calendar:update',
    'calendar:delete',
    'event:read',
    'event:create',
    'event:update',
    'event:cancel',
    'event:reschedule',
    'event:postpone',
    'event:complete',
    'meeting:create',
    'meeting:update',
    'meeting:cancel',
    'meeting:reschedule',
    'user:read',
    'people:read',
    'people:create',
    'people:update',
    'people:delete',
    'location:read',
    'location:create',
    'location:update',
    'location:delete',
    'availability:read',
    'meeting-request:create',
    'meeting-request:approve',
    'meeting-request:read',
    'role:read'
  ],
  EXECUTIVE: [...READ_ONLY],
  RECEPTIONIST: [
    ...READ_ONLY,
    'event:create',
    'event:update',
    'event:cancel',
    'meeting-request:create'
  ],
  MEMBER: [...READ_ONLY]
}

export function permissionsForRoles(roles: RoleKey[]): Set<PermissionKey> {
  const set = new Set<PermissionKey>()
  for (const role of roles) {
    const perms = DEFAULT_ROLE_PERMISSIONS[role]
    if (perms) for (const p of perms) set.add(p)
  }
  return set
}

export function hasPermission(roles: RoleKey[], permission: PermissionKey): boolean {
  return permissionsForRoles(roles).has(permission)
}

export function hasAnyPermission(roles: RoleKey[], permissions: PermissionKey[]): boolean {
  return permissions.some((p) => hasPermission(roles, p))
}

export function hasAllPermissions(roles: RoleKey[], permissions: PermissionKey[]): boolean {
  return permissions.every((p) => hasPermission(roles, p))
}

export function isAdminRole(roles: RoleKey[]): boolean {
  return roles.includes('SUPER_ADMIN') || roles.includes('ADMIN')
}

export function hasPermissionKey(permissions: string[], permission: PermissionKey): boolean {
  return permissions.includes(permission)
}

export function isValidRoleKey(value: string): value is RoleKey {
  return (ROLE_KEYS as readonly string[]).includes(value)
}

export function isValidPermissionKey(value: string): value is PermissionKey {
  return (PERMISSIONS as readonly string[]).includes(value)
}