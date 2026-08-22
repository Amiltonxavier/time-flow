import { api, buildQuery } from '@/core/http/api-client'
import type { AuditLog } from '@/shared/types/api-types'
import type { FetchAuditLogsFilters } from '../-types'

class AuditServices {
  private readonly baseUrl = '/audit-logs'

  async getLogs(
    filters: FetchAuditLogsFilters = {}
  ): Promise<{
    data: AuditLog[]
    meta?: unknown
  }> {
    return api.get<AuditLog[]>(
      `${this.baseUrl}${buildQuery({
        page: filters.page,
        limit: filters.limit,
        resource: filters.resource,
        action: filters.action
      })}`
    )
  }
}

export const auditService = new AuditServices()