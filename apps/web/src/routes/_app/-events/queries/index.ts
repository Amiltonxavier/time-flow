import { queryKeys } from '@/core/query/query-keys'
import { eventService } from '../services/event.service'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ApiError } from '@/core/http/api-client'
import type { CreateEventPayload, EventsQuery, UpdateEventPayload } from '../types/index'
import type { RescheduleForm } from '../schema/schemas'


export function useEvents(query: EventsQuery, enabled = true) {
  return useQuery({
    queryKey: queryKeys.events(query),
    queryFn: async () => {
      const { data } = await eventService.getEvents(query)
      return data
    },
    enabled
  })
}

export function useEventDetail(id: string | null, enabled = true) {
  return useQuery({
    queryKey: queryKeys.eventDetail(id ?? ''),
    queryFn: async () => {
      const { data } = await eventService.getEvent(id!)
      return data
    },
    enabled: enabled && Boolean(id)
  })
}

export function useEventHistory(id: string | null, enabled = true) {
  return useQuery({
    queryKey: queryKeys.eventHistory(id ?? ''),
    queryFn: async () => {
      const { data } = await eventService.getHistory(id!)
      return data
    },
    enabled: enabled && Boolean(id)
  })
}


function invalidateEventCaches(queryClient: ReturnType<typeof useQueryClient>): void {
  queryClient.invalidateQueries({ queryKey: ['events'] })
  queryClient.invalidateQueries({ queryKey: ['availability'] })
}

export function useCreateEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateEventPayload) => eventService.createEvent(payload),
    onSuccess: () => {
      toast.success('Evento criado.')
      invalidateEventCaches(queryClient)
    },
    onError: handleEventError
  })
}

export function useUpdateEvent(onSuccessEvent?: (id: string) => void) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateEventPayload }) =>
      eventService.updateEvent(id, payload),
    onSuccess: (result) => {
      toast.success('Evento atualizado.')
      invalidateEventCaches(queryClient)
      onSuccessEvent?.(result.data.id)
    },
    onError: handleEventError
  })
}

export function useConfirmEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => eventService.confirmEvent(id, reason),
    onSuccess: () => {
      toast.success('Evento confirmado.')
      invalidateEventCaches(queryClient)
    },
    onError: handleEventError
  })
}

export function useStartEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => eventService.startEvent(id),
    onSuccess: () => {
      toast.success('Evento iniciado.')
      invalidateEventCaches(queryClient)
    },
    onError: handleEventError
  })
}

export function useCompleteEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => eventService.completeEvent(id),
    onSuccess: () => {
      toast.success('Evento concluído.')
      invalidateEventCaches(queryClient)
    },
    onError: handleEventError
  })
}

export function useCancelEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => eventService.cancelEvent(id, reason),
    onSuccess: () => {
      toast.success('Evento cancelado.')
      invalidateEventCaches(queryClient)
    },
    onError: handleEventError
  })
}

export function usePostponeEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RescheduleForm }) =>
      eventService.postponeEvent(id, payload),
    onSuccess: () => {
      toast.success('Evento postergado.')
      invalidateEventCaches(queryClient)
    },
    onError: handleEventError
  })
}

export function useRescheduleEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RescheduleForm }) =>
      eventService.rescheduleEvent(id, payload),
    onSuccess: () => {
      toast.success('Evento reagendado.')
      invalidateEventCaches(queryClient)
    },
    onError: handleEventError
  })
}

export function useDeleteEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => eventService.deleteEvent(id),
    onSuccess: () => {
      toast.success('Evento eliminado.')
      invalidateEventCaches(queryClient)
    },
    onError: handleEventError
  })
}

export function useImportIcs() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ calendarId, file, options }: {
      calendarId: string
      file: File
      options?: { defaultType?: string; skipDuplicates?: boolean }
    }) => eventService.importIcs(calendarId, file, options),
    onSuccess: (result) => {
      const { imported, skipped, errors } = result.data
      if (errors.length > 0) {
        toast.warning(`${imported} evento(s) importado(s), ${skipped} ignorado(s), ${errors.length} erro(s).`)
      } else {
        toast.success(`${imported} evento(s) importado(s) com sucesso.`)
      }
      invalidateEventCaches(queryClient)
    },
    onError: handleEventError
  })
}

function handleEventError(error: unknown): void {
  if (error instanceof ApiError) {
    if (error.code === 'EVENT_CONFLICT') {
      toast.error('Este horário entra em conflito com outro compromisso.', {
        description: 'Consulte a agenda e escolha outro horário.'
      })
      return
    }
    if (error.code === 'EVENT_CONCURRENT_MODIFICATION') {
      toast.error('O evento foi alterado noutro lugar. Recarregue os dados.', {
        description: error.message
      })
      return
    }
    if (error.code === 'EVENT_IN_PAST') {
      toast.error('Não é possível criar eventos no passado.')
      return
    }
    if (error.code === 'EVENT_INVALID_TRANSITION' || error.code === 'EVENT_INVALID_STATUS') {
      toast.error('A ação não é permitida no estado atual do evento.')
      return
    }
    if (error.code === 'VALIDATION_ERROR' || error.code === 'VALIDATION_INVALID_DATA') {
      toast.error('Verifique os dados do formulário.')
      return
    }
    toast.error(error.message, { description: error.code })
    return
  }
  toast.error('Não foi possível concluir a operação.')
}

export interface EventSuggestion {
  date: string
  dayOfWeek: string
  startTime: string
  endTime: string
  score: number
  reason: string
}

export interface EventSuggestionsParams {
  calendarId?: string
  personId?: string
  eventType: string
  durationMinutes: number
  from: string
  to: string
  preparationMargin?: number
  closingMargin?: number
}

export function useEventSuggestions(params: EventSuggestionsParams | null, enabled = true) {
  return useQuery({
    queryKey: ['event-suggestions', params],
    queryFn: async () => {
      const { data } = await eventService.getSuggestions(params!)
      return data.suggestions
    },
    enabled: enabled && !!params && !!params.eventType && params.durationMinutes > 0
  })
}