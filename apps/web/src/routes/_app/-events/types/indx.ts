import type { EventFormValues } from "../schema/schemas"

export interface CreateEventPayload {
  calendarId: string
  locationId?: string | null
  title: string
  description?: string
  type: EventFormValues['type']
  startAt: string
  endAt: string
  estimatedDuration?: number
  preparationMargin?: number
  delayMargin?: number
  closingMargin?: number
  priority?: EventFormValues['priority']
  isPrivate?: boolean
  allowsOverlap?: boolean
}

export interface UpdateEventPayload {
  title?: string
  description?: string | null
  locationId?: string | null
  type?: EventFormValues['type']
  priority?: EventFormValues['priority']
  isPrivate?: boolean
  allowsOverlap?: boolean
  estimatedDuration?: number | null
  preparationMargin?: number
  delayMargin?: number
  closingMargin?: number
}

export interface FetchEventsQuery {
  calendarId?: string
  personId?: string
  from?: string
  to?: string
  type?: string
  status?: string
  locationId?: string
  page?: number
  limit?: number
}

export interface CreateEventPayload {
  calendarId: string
  locationId?: string | null
  title: string
  description?: string
  type: EventFormValues['type']
  startAt: string
  endAt: string
  estimatedDuration?: number
  preparationMargin?: number
  delayMargin?: number
  closingMargin?: number
  priority?: EventFormValues['priority']
  isPrivate?: boolean
  allowsOverlap?: boolean
}

export interface UpdateEventPayload {
  title?: string
  description?: string | null
  locationId?: string | null
  type?: EventFormValues['type']
  priority?: EventFormValues['priority']
  isPrivate?: boolean
  allowsOverlap?: boolean
  estimatedDuration?: number | null
  preparationMargin?: number
  delayMargin?: number
  closingMargin?: number
}

export interface EventsQuery {
  calendarId?: string
  personId?: string
  from?: string
  to?: string
  type?: string
  status?: string
  locationId?: string
  page?: number
  limit?: number
}

export interface AddParticipantPayload {
  personId?: string
  name?: string
  email?: string
  type: 'INTERNAL' | 'PERSON' | 'EXTERNAL' | 'GUEST'
  role?: string
  status?: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'TENTATIVE'
}

export interface UpdateParticipantPayload {
  status?: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'TENTATIVE'
  role?: string
  name?: string
  email?: string
}
