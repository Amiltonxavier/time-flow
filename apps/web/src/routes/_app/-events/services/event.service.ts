import { api, buildQuery } from '@/core/http/api-client'
import type {
  CalendarEvent,
  EventHistoryItem,
  Participant
} from '@/shared/types/api-types'
import type { RescheduleForm } from '../schema/schemas'
import type { AddParticipantPayload, CreateEventPayload, EventsQuery, UpdateEventPayload, UpdateParticipantPayload } from '../types/index'
import { tokenCookie } from '@/core/auth/token-cookie'
import { API_BASE, API_PREFIX } from '@/core/config/env'


class EventServices {
  private readonly baseUrl = '/events'

  /**
   * Lista eventos.
   */
  async getEvents(
    query: EventsQuery = {}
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

  // ── ICS ─────────────────────────────────────────────

  async downloadEventIcs(eventId: string): Promise<Blob> {
    const token = tokenCookie.get()
    const response = await fetch(`${API_BASE}${API_PREFIX}${this.baseUrl}/${eventId}/ical`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
    if (!response.ok) throw new Error('Falha ao descargar ficheiro ICS.')
    return response.blob()
  }

  async importIcs(
    calendarId: string,
    file: File,
    options?: { defaultType?: string; skipDuplicates?: boolean }
  ): Promise<{
    data: { imported: number; skipped: number; errors: Array<{ uid: string | null; summary: string; reason: string }> }
  }> {
    const formData = new FormData()
    formData.append('file', file)
    if (options?.defaultType) formData.append('defaultType', options.defaultType)
    if (options?.skipDuplicates !== undefined) formData.append('skipDuplicates', String(options.skipDuplicates))
    return api.post<{
      imported: number
      skipped: number
      errors: Array<{ uid: string | null; summary: string; reason: string }>
    }>(`${this.baseUrl}/import-ics/${calendarId}`, formData)
  }

  // ── Suggestions ─────────────────────────────────────────────

  async getSuggestions(params: {
    calendarId?: string
    personId?: string
    eventType: string
    durationMinutes: number
    from: string
    to: string
    preparationMargin?: number
    closingMargin?: number
  }): Promise<{
    data: {
      suggestions: Array<{
        date: string
        dayOfWeek: string
        startTime: string
        endTime: string
        score: number
        reason: string
      }>
    }
  }> {
    return api.post<{
      suggestions: Array<{
        date: string
        dayOfWeek: string
        startTime: string
        endTime: string
        score: number
        reason: string
      }>
    }>(`${this.baseUrl}/suggestions`, params)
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