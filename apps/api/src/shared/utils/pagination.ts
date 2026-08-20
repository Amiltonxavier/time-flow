import type { ApiMeta } from '@timeflow/types'
import type { PaginationQuery } from '@timeflow/validation'

export function buildMeta(page: number, limit: number, total: number): ApiMeta {
  return {
    page,
    limit,
    total,
    totalPages: total === 0 ? 0 : Math.ceil(total / limit)
  }
}

export function toPagination(query: PaginationQuery): { skip: number; take: number } {
  return {
    skip: (query.page - 1) * query.limit,
    take: query.limit
  }
}