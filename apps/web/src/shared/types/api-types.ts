import type {
  ApiMeta,
  CalendarType,
  EventPriority,
  EventStatus,
  EventType,
  LocationType,
  MeetingRequestStatus,
  PersonStatus,
  RoleKey,
  UserStatus
} from '@timeflow/types'

export type { ApiMeta }

export interface PersonSummary {
  id: string
  name: string
  title?: string | null
}

export interface CalendarSummary {
  id: string
  organizationId: string
  personId: string
  name: string
  type: CalendarType
  timezone: string
  color: string
  isDefault: boolean
  settings: unknown
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED'
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  person?: PersonSummary | null
  _count?: { events: number; accesses: number }
  access?: { scope: 'read' | 'write' }
}

export interface WorkingHours {
  dayOfWeek: number
  openTime: string
  closeTime: string
  isClosed?: boolean
}

export interface CalendarDetail extends CalendarSummary {
  workingHours?: WorkingHourRow[]
  accesses?: CalendarAccess[]
}

export interface WorkingHourRow {
  id?: string
  dayOfWeek: number
  openTime: string
  closeTime: string
}

export interface CalendarAccess {
  id: string
  calendarId: string
  userId: string
  scope: 'read' | 'write'
  grantedBy: string
  createdAt: string
  user?: { id: string; name: string; email: string }
}

export interface LocationSummary {
  id: string
  organizationId: string
  name: string
  type: LocationType
  address: string | null
  capacity: number | null
  isActive: boolean
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

export interface Participant {
  id: string
  eventId: string
  participantType: 'INTERNAL' | 'PERSON' | 'EXTERNAL' | 'GUEST'
  name: string
  email?: string | null
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'TENTATIVE'
  userId?: string | null
  personId?: string | null
}

export interface CalendarEvent {
  id: string
  organizationId: string
  calendarId: string
  locationId: string | null
  title: string
  description: string | null
  type: EventType
  status: EventStatus
  startAt: string
  endAt: string
  estimatedDuration: number | null
  preparationMargin: number
  delayMargin: number
  closingMargin: number
  priority: EventPriority
  isPrivate: boolean
  allowsOverlap: boolean
  cancellationReason: string | null
  postponeReason: string | null
  rescheduleReason: string | null
  cancelledAt: string | null
  cancelledBy: string | null
  completedAt: string | null
  completedBy: string | null
  version: number
  createdBy: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  calendar?: CalendarSummary | null
  location?: LocationSummary | null
  participants?: Participant[]
}

export interface EventHistoryItem {
  id: string
  eventId: string
  action: string
  reason?: string | null
  changes?: Record<string, unknown> | null
  actorId: string | null
  createdAt: string
  actor?: { id: string; name: string; email: string } | null
}

export interface Person {
  id: string
  organizationId: string
  name: string
  title?: string | null
  email?: string | null
  phone?: string | null
  timezone?: string | null
  status: PersonStatus
  createdBy?: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  calendars?: Array<{
    id: string
    name: string
    type: CalendarType
    status: string
    isDefault?: boolean
  }>
}

export interface MeetingRequest {
  id: string
  organizationId: string
  requesterId: string
  calendarId: string
  eventId: string | null
  title: string
  description: string | null
  requestedStartAt: string
  requestedEndAt: string
  suggestedSlots: Array<{ startAt: string; endAt: string }> | null
  status: MeetingRequestStatus
  decisionReason: string | null
  decidedBy: string | null
  decidedAt: string | null
  expiresAt: string | null
  createdAt: string
  updatedAt: string
  requester?: { id: string; name: string; email: string }
  calendar?: CalendarSummary | null
}

export interface UserRecord {
  id: string
  name: string
  email: string
  status: UserStatus
  emailVerifiedAt: string | null
  lastLoginAt: string | null
  createdAt: string
  updatedAt: string
  roles: Array<{ role: { id: string; name: string; key: RoleKey } }>
}

export interface RoleRecord {
  id: string
  organizationId: string
  name: string
  key: RoleKey
  description: string | null
  isSystem: boolean
  createdAt: string
  updatedAt: string
  permissions?: Array<{ key: string }>
  _count?: { users: number }
}

export interface PermissionRecord {
  id: string
  key: string
  name: string
  description: string | null
  module: string
  category: string
}

export interface AuditLog {
  id: string
  organizationId: string
  actorId: string | null
  action: string
  resource: string
  resourceId: string | null
  metadata: Record<string, unknown> | null
  ip: string | null
  userAgent: string | null
  createdAt: string
  actor?: { id: string; name: string; email: string } | null
}

export interface AvailabilityWindow {
  from: string
  until: string
}

export interface AvailabilityResult {
  occupied: AvailabilityWindow[]
  free: AvailabilityWindow[]
  nextEvent?: CalendarEvent | null
}

export interface Paginated<T> {
  data: T[]
  meta: ApiMeta
}