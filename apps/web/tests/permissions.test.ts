import { describe, it, expect } from 'vitest'
import { hasPermission, isAdminRole, DEFAULT_ROLE_PERMISSIONS } from '@/core/auth/permissions'
import { isValidRoleKey } from '@/core/auth/permissions'

describe('permissions', () => {
  it('ADMIN tem todas as permissões', () => {
    expect(hasPermission(['ADMIN'], 'event:create')).toBe(true)
    expect(hasPermission(['ADMIN'], 'user:update')).toBe(true)
  })

  it('MEMBER apenas leitura', () => {
    expect(hasPermission(['MEMBER'], 'event:read')).toBe(true)
    expect(hasPermission(['MEMBER'], 'event:create')).toBe(false)
  })

  it('RECEPTIONIST pode criar eventos mas não gerir utilizadores', () => {
    expect(hasPermission(['RECEPTIONIST'], 'event:create')).toBe(true)
    expect(hasPermission(['RECEPTIONIST'], 'user:update')).toBe(false)
  })

  it('distingue papéis de administração', () => {
    expect(isAdminRole(['SUPER_ADMIN'])).toBe(true)
    expect(isAdminRole(['ADMIN'])).toBe(true)
    expect(isAdminRole(['MEMBER'])).toBe(false)
  })

  it('valida chaves de papel', () => {
    expect(isValidRoleKey('ADMIN')).toBe(true)
    expect(isValidRoleKey('UNKNOWN')).toBe(false)
  })

  it('todos os papéis têm permissões definidas', () => {
    for (const role of Object.keys(DEFAULT_ROLE_PERMISSIONS)) {
      expect(DEFAULT_ROLE_PERMISSIONS[role as keyof typeof DEFAULT_ROLE_PERMISSIONS].length).toBeGreaterThan(0)
    }
  })
})