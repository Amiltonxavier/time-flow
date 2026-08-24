import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ApiError } from '@/core/http/api-client'
import type { AddParticipantPayload, UpdateParticipantPayload } from '../types/index'
import { eventService } from '../services/event.service'

export function useParticipants(eventId: string | null) {
  return useQuery({
    queryKey: ['events', eventId, 'participants'],
    queryFn: async () => {
      const { data } = await eventService.getParticipants(eventId!)
      return data
    },
    enabled: Boolean(eventId)
  })
}

function invalidateParticipants(queryClient: ReturnType<typeof useQueryClient>, eventId: string): void {
  queryClient.invalidateQueries({ queryKey: ['events', eventId, 'participants'] })
}

export function useAddParticipant(eventId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: AddParticipantPayload) => eventService.addParticipant(eventId, payload),
    onSuccess: () => {
      toast.success('Participante adicionado.')
      invalidateParticipants(queryClient, eventId)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível adicionar o participante.')
  })
}

export function useUpdateParticipant(eventId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ participantId, payload }: { participantId: string; payload: UpdateParticipantPayload }) =>
      eventService.updateParticipant(eventId, participantId, payload),
    onSuccess: () => {
      invalidateParticipants(queryClient, eventId)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível atualizar o participante.')
  })
}

export function useRemoveParticipant(eventId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (participantId: string) => eventService.removeParticipant(eventId, participantId),
    onSuccess: () => {
      toast.success('Participante removido.')
      invalidateParticipants(queryClient, eventId)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível remover o participante.')
  })
}
