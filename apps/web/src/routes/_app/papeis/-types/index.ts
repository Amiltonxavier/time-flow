export interface PermissionRecord {
  id: string
  key: string
  module: string
  description: string | null
}

export interface CreateRolePayload {
  name: string
  key: string
  description?: string
  permissionKeys: string[]
}

export interface UpdateRolePayload {
  name?: string
  description?: string
  permissionKeys?: string[]
}