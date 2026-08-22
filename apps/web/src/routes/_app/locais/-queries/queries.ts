import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/core/query/query-keys'
import { ApiError } from '@/core/http/api-client'
import { createLocation, deleteLocation, fetchLocations, updateLocation } from '../-services/location.service'
import type { LocationFormValues } from '../-schema/schemas'

export function useLocations() {
  return useQuery({
    queryKey: queryKeys.locations({ all: true }),
    queryFn: async () => {
      const { data } = await fetchLocations({ limit: 100 })
      return data
    },
    staleTime: 60_000
  })
}

function invalidate(queryClient: ReturnType<typeof useQueryClient>): void {
  queryClient.invalidateQueries({ queryKey: ['locations'] })
}

export function useCreateLocation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: LocationFormValues) => createLocation(payload),
    onSuccess: () => {
      toast.success('Local criado.')
      invalidate(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível criar o local.')
  })
}

export function useUpdateLocation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: LocationFormValues }) =>
      updateLocation(id, payload),
    onSuccess: () => {
      toast.success('Local atualizado.')
      invalidate(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível atualizar o local.')
  })
}

export function useDeleteLocation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteLocation(id),
    onSuccess: () => {
      toast.success('Local eliminado.')
      invalidate(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível eliminar o local.')
  })
}