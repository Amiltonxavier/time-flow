import { api, buildQuery, paginationParams } from '@/core/http/api-client'
import type { ApiMeta, LocationSummary } from '@/shared/types/api-types'
import type { LocationFormValues } from '../-schema/schemas'

export function fetchLocations(filters: { page?: number; limit?: number; type?: string; isActive?: string; search?: string } = {}): Promise<{
  data: LocationSummary[]
  meta?: ApiMeta
}> {
  return api.get<LocationSummary[]>(
    `/locations${buildQuery({
      page: filters.page,
      limit: filters.limit,
      type: filters.type,
      isActive: filters.isActive,
      search: filters.search
    })}`
  )
}

export function createLocation(payload: LocationFormValues): Promise<{ data: LocationSummary }> {
  return api.post<LocationSummary>('/locations', payload)
}

export function updateLocation(id: string, payload: LocationFormValues): Promise<{ data: LocationSummary }> {
  return api.patch<LocationSummary>(`/locations/${id}`, payload)
}

export function deleteLocation(id: string): Promise<{ data: unknown }> {
  return api.delete<unknown>(`/locations/${id}`)
}

export { paginationParams }