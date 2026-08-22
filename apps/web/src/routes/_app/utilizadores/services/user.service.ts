import { api, buildQuery } from '@/core/http/api-client'
import type {
  UserRecord
} from '@/shared/types/api-types'
import type {  CreateUserPayload,  FetchUsersFilters,  RevokeUserSessionsResponse,  UpdateUserPayload } from '../-types'



class UserServices {
  private readonly baseUrl = '/users'

  async getUsers(
    filters: FetchUsersFilters = {}
  ): Promise<{
    data: UserRecord[]
    meta?: unknown
  }> {
    return api.get<UserRecord[]>(
      `${this.baseUrl}${buildQuery({
        page: filters.page,
        limit: filters.limit,
        search: filters.search,
        status: filters.status
      })}`
    )
  }

  async getUser(id: string): Promise<{
    data: UserRecord
  }> {
    return api.get<UserRecord>(
      `${this.baseUrl}/${id}`
    )
  }

  async createUser(
    payload: CreateUserPayload
  ): Promise<{
    data: UserRecord
  }> {
    return api.post<UserRecord>(
      this.baseUrl,
      payload
    )
  }

  async updateUser(
    id: string,
    payload: UpdateUserPayload
  ): Promise<{
    data: UserRecord
  }> {
    return api.patch<UserRecord>(
      `${this.baseUrl}/${id}`,
      payload
    )
  }

  async deleteUser(
    id: string
  ): Promise<{
    data: unknown
  }> {
    return api.delete<unknown>(
      `${this.baseUrl}/${id}`
    )
  }

  async revokeUserSessions(
    userId: string
  ): Promise<{
    data: RevokeUserSessionsResponse
  }> {
    return api.delete<RevokeUserSessionsResponse>(
      `/auth/sessions/${userId}`
    )
  }
}

export const userService = new UserServices()