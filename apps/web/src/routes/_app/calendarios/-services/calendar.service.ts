import { api } from '@/core/http/api-client'
import type { CalendarDetail } from '@/shared/types/api-types'
import type { CreateCalendarPayload, GrantCalendarAccessPayload, UpdateCalendarPayload, WorkingHoursEntry } from '../-types'


class CalendarServices {
  private readonly baseUrl = '/calendars'

  async getCalendars(): Promise<{
    data: CalendarDetail[]
  }> {
    return api.get<CalendarDetail[]>(
      this.baseUrl
    )
  }

  async getCalendar(
    id: string
  ): Promise<{
    data: CalendarDetail
  }> {
    return api.get<CalendarDetail>(
      `${this.baseUrl}/${id}`
    )
  }

  async createCalendar(
    payload: CreateCalendarPayload
  ): Promise<{
    data: CalendarDetail
  }> {
    return api.post<CalendarDetail>(
      this.baseUrl,
      payload
    )
  }

  async updateCalendar(
    id: string,
    payload: UpdateCalendarPayload
  ): Promise<{
    data: CalendarDetail
  }> {
    return api.patch<CalendarDetail>(
      `${this.baseUrl}/${id}`,
      payload
    )
  }

  async deleteCalendar(
    id: string
  ): Promise<{
    data: unknown
  }> {
    return api.delete<unknown>(
      `${this.baseUrl}/${id}`
    )
  }

  async grantAccess(
    id: string,
    payload: GrantCalendarAccessPayload
  ): Promise<{
    data: {
      granted: boolean
    }
  }> {
    return api.post<{ granted: boolean }>(
      `${this.baseUrl}/${id}/access`,
      payload
    )
  }

  async revokeAccess(
    id: string,
    userId: string
  ): Promise<{
    data: {
      revoked: boolean
    }
  }> {
    return api.delete<{ revoked: boolean }>(
      `${this.baseUrl}/${id}/access/${userId}`
    )
  }

  async setWorkingHours(
    id: string,
    entries: WorkingHoursEntry[]
  ): Promise<{
    data: {
      updated: boolean
      entries: number
    }
  }> {
    return api.put<{
      updated: boolean
      entries: number
    }>(
      `${this.baseUrl}/${id}/working-hours`,
      { entries }
    )
  }

  async getWorkingHours(
    id: string
  ): Promise<{
    data: {
      entries: WorkingHoursEntry[]
    }
  }> {
    return api.get<{
      entries: WorkingHoursEntry[]
    }>(
      `${this.baseUrl}/${id}/working-hours`
    )
  }
}

export const calendarService = new CalendarServices()