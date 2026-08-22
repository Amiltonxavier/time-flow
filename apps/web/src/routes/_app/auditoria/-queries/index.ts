import { queryKeys } from '@/core/query/query-keys'
import { auditService } from '../-services/audit.service'
import { useQuery } from '@tanstack/react-query'

export function useAuditLogs(filters: { resource?: string; action?: string } = {}) {
  return useQuery({
    queryKey: queryKeys.auditLogs(filters),
    queryFn: async () => {
      const { data } = await auditService.getLogs({ ...filters, limit: 100 })
      return data
    },
    staleTime: 30_000
  })
}