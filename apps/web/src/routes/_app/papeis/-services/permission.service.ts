import { api } from '@/core/http/api-client'
import type { PermissionRecord } from '../-types'


class PermissionServices {
  private readonly baseUrl = '/permissions'

  async getPermissions(): Promise<{
    data: PermissionRecord[]
  }> {
    return api.get<PermissionRecord[]>(
      this.baseUrl
    )
  }
}

export const permissionService =
  new PermissionServices()