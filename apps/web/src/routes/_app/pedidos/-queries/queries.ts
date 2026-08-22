import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/core/query/query-keys'
import { ApiError } from '@/core/http/api-client'
import {
  approveMeetingRequest,
  cancelMeetingRequest,
  createMeetingRequest,
  declineMeetingRequest,
  fetchMeetingRequestDetail,
  fetchMeetingRequests,
  rescheduleMeetingRequest
} from '../-services/meeting-request.service'
import type { MeetingRequestFormValues } from '../-schema/schemas'

export function useMeetingRequests(filters: { status?: string; calendarId?: string } = {}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.meetingRequests(filters),
    queryFn: async () => {
      const { data } = await fetchMeetingRequests({ ...filters, limit: 100 })
      return data
    },
    enabled,
    refetchInterval: (query) => {
      const hasPending = query.state.data?.some((request) => request.status === 'PENDING')
      return hasPending ? 60_000 : false
    }
  })
}

export function useMeetingRequestDetail(id: string | null) {
  return useQuery({
    queryKey: queryKeys.meetingRequestDetail(id ?? ''),
    queryFn: async () => {
      const { data } = await fetchMeetingRequestDetail(id!)
      return data
    },
    enabled: Boolean(id)
  })
}

function invalidateRequests(queryClient: ReturnType<typeof useQueryClient>): void {
  queryClient.invalidateQueries({ queryKey: ['meeting-requests'] })
  queryClient.invalidateQueries({ queryKey: ['events'] })
}

export function useCreateMeetingRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: MeetingRequestFormValues) => createMeetingRequest(payload),
    onSuccess: () => {
      toast.success('Pedido de reunião criado.')
      invalidateRequests(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível criar o pedido.')
  })
}

export function useApproveMeetingRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => approveMeetingRequest(id),
    onSuccess: (result) => {
      toast.success('Pedido aprovado. Evento criado.')
      invalidateRequests(queryClient)
      if (result.data.eventId) {
        queryClient.invalidateQueries({ queryKey: ['events', 'detail', result.data.eventId] })
      }
    },
    onError: (error) => {
      if (error instanceof ApiError && error.isConflict()) {
        toast.error('O horário proposto entra em conflito com outro compromisso.', {
          description: 'Reagende a proposta ou escolha outro horário.'
        })
        return
      }
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível aprovar o pedido.')
    }
  })
}

export function useDeclineMeetingRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => declineMeetingRequest(id, reason),
    onSuccess: () => {
      toast.success('Pedido recusado.')
      invalidateRequests(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível recusar o pedido.')
  })
}

export function useRescheduleMeetingRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { requestedStartAt: string; requestedEndAt: string } }) =>
      rescheduleMeetingRequest(id, payload),
    onSuccess: () => {
      toast.success('Proposta reagendada.')
      invalidateRequests(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível reagendar a proposta.')
  })
}

export function useCancelMeetingRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => cancelMeetingRequest(id),
    onSuccess: () => {
      toast.success('Pedido cancelado.')
      invalidateRequests(queryClient)
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível cancelar o pedido.')
  })
}