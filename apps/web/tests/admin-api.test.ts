import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@/core/http/api-client', () => {
  class MockApiError extends Error {
    status: number
    code?: string
    constructor(message: string, status = 400, code?: string) {
      super(message)
      this.status = status
      this.code = code
    }
  }
  const calls: Array<{ method: string; url: string; body?: unknown }> = []
  const respond = (method: string) =>
    vi.fn((url: string, body?: unknown) => {
      calls.push({ method, url, body })
      return Promise.resolve({ data: { ok: true } })
    })
  const api = {
    get: respond('GET'),
    post: respond('POST'),
    patch: respond('PATCH'),
    put: respond('PUT'),
    delete: respond('DELETE')
  }
  return { api, ApiError: MockApiError, __calls: calls }
})

import { api } from '@/core/http/api-client'
import { userService } from '@/routes/_app/utilizadores/-services/user.service'
import { roleService } from '@/routes/_app/papeis/-services/role.service'
import { permissionService } from '@/routes/_app/papeis/-services/permission.service'

const mockApi = vi.mocked(api, true)

beforeEach(() => {
  vi.clearAllMocks()
})

describe('admin api (contratos novos)', () => {
  it('createUser envia roleIds[] em vez de role', async () => {
    await userService.createUser({ name: 'Ana', email: 'ana@x.pt', password: 'secret12', roleIds: ['r1', 'r2'] })
    expect(mockApi.post).toHaveBeenCalledWith('/users', {
      name: 'Ana',
      email: 'ana@x.pt',
      password: 'secret12',
      roleIds: ['r1', 'r2']
    })
  })

  it('updateUser usa PATCH /users/:id sem campo role', async () => {
    await userService.updateUser('u1', { name: 'Novo nome', status: 'ACTIVE' })
    expect(mockApi.patch).toHaveBeenCalledWith('/users/u1', { name: 'Novo nome', status: 'ACTIVE' })
  })

  it('setUserRoles usa PUT /roles/users/:id/roles', async () => {
    await roleService.setUserRoles('u1', ['ADMIN', 'MEMBER'])
    expect(mockApi.put).toHaveBeenCalledWith('/roles/users/u1/roles', { roleIds: ['ADMIN', 'MEMBER'] })
  })

  it('revokeUserSessions usa DELETE /auth/sessions/:userId', async () => {
    await userService.revokeUserSessions('u1')
    expect(mockApi.delete).toHaveBeenCalledWith('/auth/sessions/u1')
  })

  it('fetchSystemRoles e fetchPermissions usam os catálogos', async () => {
    await roleService.getSystemRoles()
    await permissionService.getPermissions()
    expect(mockApi.get).toHaveBeenCalledWith('/roles/system')
    expect(mockApi.get).toHaveBeenCalledWith('/permissions')
  })

  it('createRole envia permissionKeys', async () => {
    await roleService.createRole({ name: 'Gestor', key: 'GESTOR', description: 'd', permissionKeys: ['event:create'] })
    expect(mockApi.post).toHaveBeenCalledWith('/roles', {
      name: 'Gestor',
      key: 'GESTOR',
      description: 'd',
      permissionKeys: ['event:create']
    })
  })
})
