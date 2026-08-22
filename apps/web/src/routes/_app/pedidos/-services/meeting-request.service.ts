import { api, buildQuery } from '@/core/http/api-client'
import type { ApiMeta, MeetingRequest } from '@/shared/types/api-types'
import type { MeetingRequestFormValues } from '../-schema/schemas'

export function fetchMeetingRequests(filters: {
  status?: string
  calendarId?: string
  page?: number
  limit?: number
} = {}): Promise<{ data: MeetingRequest[]; meta?: ApiMeta }> {
  return api.get<MeetingRequest[]>(
    `/meeting-requests${buildQuery({
      status: filters.status,
      calendarId: filters.calendarId,
      ...(filters.page ? { page: filters.page } : {}),
      ...(filters.limit ? { limit: filters.limit } : {})
    })}`
  )
}

export function fetchMeetingRequestDetail(id: string): Promise<{ data: MeetingRequest }> {
  return api.get<MeetingRequest>(`/meeting-requests/${id}`)
}

export function createMeetingRequest(payload: MeetingRequestFormValues): Promise<{ data: MeetingRequest }> {
  return api.post<MeetingRequest>('/meeting-requests', payload)
}

export function approveMeetingRequest(id: string): Promise<{ data: MeetingRequest & { eventId?: string } }> {
  return api.post<MeetingRequest & { eventId?: string }>(`/meeting-requests/${id}/approve`, {})
}

export function declineMeetingRequest(id: string, reason: string): Promise<{ data: MeetingRequest }> {
  return api.post<MeetingRequest>(`/meeting-requests/${id}/decline`, { reason })
}

export function rescheduleMeetingRequest(
  id: string,
  payload: { requestedStartAt: string; requestedEndAt: string }
): Promise<{ data: MeetingRequest }> {
  return api.post<MeetingRequest>(`/meeting-requests/${id}/reschedule`, payload)
}

export function cancelMeetingRequest(id: string): Promise<{ data: MeetingRequest }> {
  return api.post<MeetingRequest>(`/meeting-requests/${id}/cancel`, {})
}