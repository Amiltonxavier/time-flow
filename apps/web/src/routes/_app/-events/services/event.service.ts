import { api, buildQuery } from '@/core/http/api-client'
import type {
  CalendarEvent,
  EventHistoryItem,
  Participant
} from '@/shared/types/api-types'
import type { RescheduleForm } from '../schema/schemas'
import type { AddParticipantPayload, CreateEventPayload, FetchEventsQuery, UpdateEventPayload, UpdateParticipantPayload } from '../types/indx'


class EventServices {
  private readonly baseUrl = '/events'

  /**
   * Lista eventos.
   */
  async getEvents(
    query: FetchEventsQuery = {}
  ): Promise<{
    data: CalendarEvent[]
    meta?: unknown
  }> {
    return api.get<CalendarEvent[]>(
      `${this.baseUrl}${buildQuery({
        calendarId: query.calendarId,
        personId: query.personId,
        from: query.from,
        to: query.to,
        type: query.type,
        status: query.status,
        locationId: query.locationId,
        page: query.page,
        limit: query.limit
      })}`
    )
  }

  /**
   * Obtém os detalhes de um evento.
   */
  async getEvent(
    id: string
  ): Promise<{
    data: CalendarEvent
  }> {
    return api.get<CalendarEvent>(
      `${this.baseUrl}/${id}`
    )
  }

  /**
   * Cria um evento.
   */
  async createEvent(
    payload: CreateEventPayload
  ): Promise<{
    data: CalendarEvent
  }> {
    return api.post<CalendarEvent>(
      this.baseUrl,
      payload
    )
  }

  /**
   * Atualiza um evento.
   */
  async updateEvent(
    id: string,
    payload: UpdateEventPayload
  ): Promise<{
    data: CalendarEvent
  }> {
    return api.patch<CalendarEvent>(
      `${this.baseUrl}/${id}`,
      payload
    )
  }

  /**
   * Remove um evento.
   */
  async deleteEvent(
    id: string
  ): Promise<{
    data: unknown
  }> {
    return api.delete<unknown>(
      `${this.baseUrl}/${id}`
    )
  }

  /**
   * Confirma um evento.
   */
  async confirmEvent(
    id: string,
    reason?: string
  ): Promise<{
    data: CalendarEvent
  }> {
    return api.post<CalendarEvent>(
      `${this.baseUrl}/${id}/confirm`,
      { reason }
    )
  }

  /**
   * Inicia um evento.
   */
  async startEvent(
    id: string
  ): Promise<{
    data: CalendarEvent
  }> {
    return api.post<CalendarEvent>(
      `${this.baseUrl}/${id}/start`,
      {}
    )
  }

  /**
   * Conclui um evento.
   */
  async completeEvent(
    id: string
  ): Promise<{
    data: CalendarEvent
  }> {
    return api.post<CalendarEvent>(
      `${this.baseUrl}/${id}/complete`,
      {}
    )
  }

  /**
   * Cancela um evento.
   */
  async cancelEvent(
    id: string,
    reason: string
  ): Promise<{
    data: CalendarEvent
  }> {
    return api.post<CalendarEvent>(
      `${this.baseUrl}/${id}/cancel`,
      { reason }
    )
  }

  /**
   * Adia um evento.
   */
  async postponeEvent(
    id: string,
    payload: RescheduleForm
  ): Promise<{
    data: CalendarEvent
  }> {
    return api.post<CalendarEvent>(
      `${this.baseUrl}/${id}/postpone`,
      payload
    )
  }

  /**
   * Reagenda um evento.
   */
  async rescheduleEvent(
    id: string,
    payload: RescheduleForm
  ): Promise<{
    data: CalendarEvent
  }> {
    return api.post<CalendarEvent>(
      `${this.baseUrl}/${id}/reschedule`,
      payload
    )
  }

  /**
   * Obtém o histórico de alterações do evento.
   */
  async getHistory(
    id: string
  ): Promise<{
    data: EventHistoryItem[]
  }> {
    return api.get<EventHistoryItem[]>(
      `${this.baseUrl}/${id}/history?limit=50`
    )
  }


    // ─────────────────────────────────────────────
  // Participants
  // ─────────────────────────────────────────────

  async getParticipants(
    eventId: string
  ): Promise<{
    data: Participant[]
  }> {
    return api.get<Participant[]>(
      `${this.baseUrl}/${eventId}/participants`
    )
  }

  async addParticipant(
    eventId: string,
    payload: AddParticipantPayload
  ): Promise<{
    data: Participant
  }> {
    return api.post<Participant>(
      `${this.baseUrl}/${eventId}/participants`,
      payload
    )
  }

  async updateParticipant(
    eventId: string,
    participantId: string,
    payload: UpdateParticipantPayload
  ): Promise<{
    data: Participant
  }> {
    return api.patch<Participant>(
      `${this.baseUrl}/${eventId}/participants/${participantId}`,
      payload
    )
  }

  async removeParticipant(
    eventId: string,
    participantId: string
  ): Promise<{
    data: {
      removed: boolean
    }
  }> {
    return api.delete<{
      removed: boolean
    }>(
      `${this.baseUrl}/${eventId}/participants/${participantId}`
    )
  }
}

export interface ConflictDetail {
  eventId?: string
  title?: string
  conflictFrom?: string
  conflictUntil?: string
}

export function checkConflict(params: {
  calendarId: string
  startAt: string
  endAt: string
  preparationMargin?: number
  delayMargin?: number
  closingMargin?: number
  ignoreEventId?: string
}): Promise<{ data: { hasConflict: boolean; conflicts: ConflictDetail[] } }> {
  return api.post<{ hasConflict: boolean; conflicts: ConflictDetail[] }>(
    '/scheduling/check-conflict',
    params
  )
}

export const eventService = new EventServices()