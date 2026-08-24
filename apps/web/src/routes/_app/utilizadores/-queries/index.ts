import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ApiError } from '@/core/http/api-client'
import { userService } from '../-services/user.service'
import { roleService } from '../../papeis/-services/role.service'
import { queryKeys } from '@/core/query/query-keys'
import type { UserFormValues } from '../-schema/schema'
import type { CreateUserPayload, UpdateUserPayload } from '../-types'

function invalidateUsers(queryClient: ReturnType<typeof useQueryClient>): void {
  queryClient.invalidateQueries({ queryKey: ['users'] })
  queryClient.invalidateQueries({ queryKey: ['audit-logs'] })
}

export function useUsers(filters: { search?: string; status?: string } = {}) {
  return useQuery({
    queryKey: queryKeys.users(filters),
    queryFn: async () => {
      const { data } = await userService.getUsers({ ...filters, limit: 100 })
      return data
    },
    staleTime: 30_000
  })
}

export function useCreateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ role, ...values }: UserFormValues & { password: string }) => {
      const { data: roles } = await roleService.getRoles()
      const roleId = roles.find((r) => r.key === role)?.id
      if (!roleId) throw new Error('Papel selecionado não disponível.')
      const payload: CreateUserPayload = { ...values, roleIds: [roleId] }
      return userService.createUser(payload)
    },
    onSuccess: () => {
      toast.success('Utilizador criado.')
      invalidateUsers(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível criar o utilizador.')
  })
}

/**
 * Atualiza o utilizador; se o papel mudou, atribui-o via
 * PUT /roles/users/:userId/roles (única via suportada pelo back-end).
 */
export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      payload,
      currentRoleKey,
      nextRoleKey
    }: {
      id: string
      payload: UpdateUserPayload
      currentRoleKey?: string
      nextRoleKey?: string
    }) => {
      await userService.updateUser(id, payload)
      if (nextRoleKey && nextRoleKey !== currentRoleKey) {
        const { data: roles } = await roleService.getRoles()
        const roleId = roles.find((r) => r.key === nextRoleKey)?.id
        if (!roleId) throw new Error('Papel selecionado não disponível.')
        await roleService.setUserRoles(id, [roleId])
      }
      return null
    },
    onSuccess: () => {
      toast.success('Utilizador atualizado.')
      invalidateUsers(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível atualizar o utilizador.')
  })
}

export function useUpdateUserStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' }) =>
      userService.updateUser(id, { status }),
    onSuccess: () => {
      toast.success('Estado do utilizador atualizado.')
      invalidateUsers(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível alterar o estado.')
  })
}

export function useRevokeUserSessions() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (userId: string) => userService.revokeUserSessions(userId),
    onSuccess: () => {
      toast.success('Sessões do utilizador revogadas.')
      invalidateUsers(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível revogar as sessões.')
  })
}

export function useDeleteUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => userService.deleteUser(id),
    onSuccess: () => {
      toast.success('Utilizador eliminado.')
      invalidateUsers(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível eliminar o utilizador.')
  })
}
