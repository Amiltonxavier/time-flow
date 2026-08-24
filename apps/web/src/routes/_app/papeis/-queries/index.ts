import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ApiError } from '@/core/http/api-client'
import { roleService } from '../-services/role.service'
import { permissionService } from '../-services/permission.service'
import type { CreateRolePayload, UpdateRolePayload } from '../-types'

export function useRoles() {
  return useQuery({
    queryKey: ['roles'],
    queryFn: async () => {
      const { data } = await roleService.getRoles()
      return data
    },
    staleTime: 5 * 60_000
  })
}

export function useSystemRoles() {
  return useQuery({
    queryKey: ['roles', 'system'],
    queryFn: async () => {
      const { data } = await roleService.getSystemRoles()
      return data
    },
    staleTime: Infinity
  })
}

export function usePermissions() {
  return useQuery({
    queryKey: ['permissions'],
    queryFn: async () => {
      const { data } = await permissionService.getPermissions()
      return data
    },
    staleTime: 5 * 60_000
  })
}

function invalidateRoles(queryClient: ReturnType<typeof useQueryClient>): void {
  queryClient.invalidateQueries({ queryKey: ['roles'] })
}

export function useCreateRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateRolePayload) => roleService.createRole(payload),
    onSuccess: () => {
      toast.success('Perfil criado.')
      invalidateRoles(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível criar o perfil.')
  })
}

export function useUpdateRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateRolePayload }) =>
      roleService.updateRole(id, payload),
    onSuccess: () => {
      toast.success('Perfil atualizado.')
      invalidateRoles(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível atualizar o perfil.')
  })
}

export function useDeleteRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => roleService.deleteRole(id),
    onSuccess: () => {
      toast.success('Perfil eliminado.')
      invalidateRoles(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível eliminar o perfil.')
  })
}
