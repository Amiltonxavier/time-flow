import { api } from '@/core/http/api-client'
import type { RoleRecord } from '@/shared/types/api-types'
import type { RoleKey } from '@timeflow/types'
import type { CreateRolePayload } from '../-types'

export interface UpdateRolePayload {
  name?: string
  description?: string
  permissionKeys?: string[]
}

export interface SetUserRolesResponse {
  assigned: boolean
  roleIds: string[]
}

class RoleServices {
  private readonly baseUrl = '/roles'

  async getRoles(): Promise<{
    data: RoleRecord[]
  }> {
    return api.get<RoleRecord[]>(
      this.baseUrl
    )
  }

  async getSystemRoles(): Promise<{
    data: readonly RoleKey[]
  }> {
    return api.get<RoleKey[]>(
      `${this.baseUrl}/system`
    )
  }

  async createRole(
    payload: CreateRolePayload
  ): Promise<{
    data: RoleRecord
  }> {
    return api.post<RoleRecord>(
      this.baseUrl,
      payload
    )
  }

  async updateRole(
    id: string,
    payload: UpdateRolePayload
  ): Promise<{
    data: RoleRecord
  }> {
    return api.patch<RoleRecord>(
      `${this.baseUrl}/${id}`,
      payload
    )
  }

  async deleteRole(
    id: string
  ): Promise<{
    data: unknown
  }> {
    return api.delete<unknown>(
      `${this.baseUrl}/${id}`
    )
  }

  /**
   * Atribui perfis a um utilizador.
   */
  async setUserRoles(
    userId: string,
    roleIds: string[]
  ): Promise<{
    data: SetUserRolesResponse
  }> {
    return api.put<SetUserRolesResponse>(
      `${this.baseUrl}/users/${userId}/roles`,
      { roleIds }
    )
  }
}

export const roleService = new RoleServices()