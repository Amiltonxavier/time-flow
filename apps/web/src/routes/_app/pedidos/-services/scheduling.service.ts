import { api } from '@/core/http/api-client'

export interface AvailableSlot {
  from: string
  until: string
}

export interface AvailableSlotsPayload {
  calendarId?: string
  personId?: string
  from: string
  to: string
  durationMinutes: number
  stepMinutes?: number
}

export function findAvailableSlots(payload: AvailableSlotsPayload): Promise<{ data: { slots: AvailableSlot[]; count: number } }> {
  return api.post<{ slots: AvailableSlot[]; count: number }>('/scheduling/available-slots', payload)
}
