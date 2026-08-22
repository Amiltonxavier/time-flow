import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/core/query/query-keys'
import { ApiError } from '@/core/http/api-client'
import {
  createPerson,
  deletePerson,
  fetchPeople,
  fetchPersonDetail,
  updatePerson
} from '../-services/people.service'
import type { PersonFormValues } from '../-schema/schemas'

export function usePeople(filters: { search?: string } = {}) {
  return useQuery({
    queryKey: queryKeys.people(filters),
    queryFn: async () => {
      const { data } = await fetchPeople({ ...filters, limit: 100 })
      return data
    },
    staleTime: 30_000
  })
}

export function usePersonDetail(id: string | null) {
  return useQuery({
    queryKey: queryKeys.personDetail(id ?? ''),
    queryFn: async () => {
      const { data } = await fetchPersonDetail(id!)
      return data
    },
    enabled: Boolean(id)
  })
}

function invalidatePeople(queryClient: ReturnType<typeof useQueryClient>): void {
  queryClient.invalidateQueries({ queryKey: ['people'] })
}

export function useCreatePerson() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: PersonFormValues) => createPerson(payload),
    onSuccess: () => {
      toast.success('Pessoa criada.')
      invalidatePeople(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível criar a pessoa.')
  })
}

export function useUpdatePerson() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: PersonFormValues }) =>
      updatePerson(id, payload),
    onSuccess: () => {
      toast.success('Pessoa atualizada.')
      invalidatePeople(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível atualizar a pessoa.')
  })
}

export function useDeletePerson() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deletePerson(id),
    onSuccess: () => {
      toast.success('Pessoa eliminada.')
      invalidatePeople(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível eliminar a pessoa.')
  })
}