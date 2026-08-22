import type { UserStatus } from "@timeflow/types"

export type StatusFilter = '' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING'

export interface FetchUsersFilters {
  page?: number
  limit?: number
  search?: string
  status?: string
}

export interface CreateUserPayload {
  name: string
  email: string
  password: string
  roleIds?: string[]
}

export interface UpdateUserPayload {
  name?: string
  email?: string
  password?: string
  status?: UserStatus
}

export interface SetUserRolesResponse {
  assigned: boolean
  roleIds: string[]
}

export interface RevokeUserSessionsResponse {
  revoked: boolean
}