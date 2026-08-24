import { describe, it, expect } from 'vitest'
import { hasPermissionKey, hasPermission, isAdminRole } from '@/core/auth/permissions'

describe('hasPermissionKey', () => {
  it('retorna true quando a permissão existe na lista', () => {
    expect(hasPermissionKey(['event:read', 'event:create'], 'event:read')).toBe(true)
  })

  it('retorna false quando a permissão não existe', () => {
    expect(hasPermissionKey(['event:read'], 'event:create')).toBe(false)
  })

  it('retorna false para lista vazia', () => {
    expect(hasPermissionKey([], 'event:read')).toBe(false)
  })

  it('funciona com permissões de calendar', () => {
    const perms = ['calendar:read', 'calendar:update', 'people:read']
    expect(hasPermissionKey(perms, 'calendar:read')).toBe(true)
    expect(hasPermissionKey(perms, 'calendar:delete')).toBe(false)
  })
})

describe('hasPermission (via roles)', () => {
  it('ADMIN tem event:create', () => {
    expect(hasPermission(['ADMIN'], 'event:create')).toBe(true)
  })

  it('MEMBER não tem event:create', () => {
    expect(hasPermission(['MEMBER'], 'event:create')).toBe(false)
  })

  it('SECRETARY tem meeting-request:approve', () => {
    expect(hasPermission(['SECRETARY'], 'meeting-request:approve')).toBe(true)
  })

  it('EXECUTIVE não tem meeting-request:approve', () => {
    expect(hasPermission(['EXECUTIVE'], 'meeting-request:approve')).toBe(false)
  })
})

describe('isAdminRole', () => {
  it('identifica SUPER_ADMIN', () => {
    expect(isAdminRole(['SUPER_ADMIN'])).toBe(true)
  })

  it('identifica ADMIN', () => {
    expect(isAdminRole(['ADMIN'])).toBe(true)
  })

  it('rejeita MEMBER', () => {
    expect(isAdminRole(['MEMBER'])).toBe(false)
  })

  it('rejeita SECRETARY', () => {
    expect(isAdminRole(['SECRETARY'])).toBe(false)
  })
})
