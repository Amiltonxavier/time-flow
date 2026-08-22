import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ApiError } from '@/core/http/api-client'
import { calendarService } from '../-services/calendar.service'
import type { CreateCalendarPayload, UpdateCalendarPayload, WorkingHoursEntry } from '../-types'


function invalidateCalendars(queryClient: ReturnType<typeof useQueryClient>): void {
  queryClient.invalidateQueries({ queryKey: ['calendars'] })
}

export function useCreateCalendar() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateCalendarPayload) => calendarService.createCalendar(payload),
    onSuccess: () => {
      toast.success('Agenda criada.')
      invalidateCalendars(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível criar a agenda.')
  })
}

export function useUpdateCalendar() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateCalendarPayload }) =>
      calendarService.updateCalendar(id, payload),
    onSuccess: () => {
      toast.success('Agenda atualizada.')
      invalidateCalendars(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível atualizar a agenda.')
  })
}

export function useDeleteCalendar() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => calendarService.deleteCalendar(id),
    onSuccess: () => {
      toast.success('Agenda eliminada.')
      invalidateCalendars(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível eliminar a agenda.')
  })
}

export function useGrantCalendarAccess() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, userId, scope }: { id: string; userId: string; scope: 'read' | 'write' }) =>
      calendarService.grantAccess(id, { userId, scope }),
    onSuccess: () => {
      toast.success('Acesso concedido.')
      invalidateCalendars(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível conceder o acesso.')
  })
}

export function useRevokeCalendarAccess() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, userId }: { id: string; userId: string }) => calendarService.revokeAccess(id, userId),
    onSuccess: () => {
      toast.success('Acesso revogado.')
      invalidateCalendars(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível revogar o acesso.')
  })
}

export function useSetWorkingHours() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, entries }: { id: string; entries: WorkingHoursEntry[] }) =>
      calendarService.setWorkingHours(id, entries),
    onSuccess: () => {
      toast.success('Horário de trabalho guardado.')
      invalidateCalendars(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível guardar o horário.')
  })
}
