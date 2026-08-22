import type { CalendarEvent } from "@/shared/types/api-types"

export interface AvailabilityQuery {
  calendarId?: string
  personId?: string
  from?: string
  to?: string
}

export interface AvailabilityResult {
  occupied: Array<{
    from: string
    until: string
  }>
  free: Array<{
    from: string
    until: string
  }>
  nextEvent?: CalendarEvent | null
}

export interface NextAvailabilityQuery {
  calendarId?: string
  personId?: string
  date: string
  duration?: number
}

export interface NextAvailabilityResult {
  event?: CalendarEvent | null
  nextFree?: {
    from: string
    until: string
  } | null
}
