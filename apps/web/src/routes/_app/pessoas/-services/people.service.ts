import { api, buildQuery } from '@/core/http/api-client'
import type { ApiMeta, Person } from '@/shared/types/api-types'
import type { PersonFormValues } from '../-schema/schemas'

export function fetchPeople(filters: { page?: number; limit?: number; search?: string } = {}): Promise<{
  data: Person[]
  meta?: ApiMeta
}> {
  return api.get<Person[]>(
    `/people${buildQuery({
      page: filters.page,
      limit: filters.limit,
      search: filters.search
    })}`
  )
}

export function fetchPersonDetail(id: string): Promise<{ data: Person }> {
  return api.get<Person>(`/people/${id}`)
}

export function createPerson(payload: PersonFormValues): Promise<{ data: Person }> {
  return api.post<Person>('/people', payload)
}

export function updatePerson(id: string, payload: PersonFormValues): Promise<{ data: Person }> {
  return api.patch<Person>(`/people/${id}`, payload)
}

export function deletePerson(id: string): Promise<{ data: unknown }> {
  return api.delete<unknown>(`/people/${id}`)
}