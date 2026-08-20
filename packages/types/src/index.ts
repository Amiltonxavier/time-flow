export const EVENT_TYPES = [
  'MEETING',
  'AUDIENCE',
  'VISIT',
  'TRAVEL',
  'LUNCH',
  'CEREMONY',
  'CONFERENCE',
  'INTERVIEW',
  'PRESENTATION',
  'DISPATCH',
  'CALL',
  'TRAINING',
  'APPOINTMENT',
  'PERSONAL',
  'INSTITUTIONAL',
  'BLOCK',
  'RESERVED_TIME',
  'OTHER'
] as const

export type EventType = (typeof EVENT_TYPES)[number]

export const EVENT_STATUSES = [
  'DRAFT',
  'REQUESTED',
  'CONFIRMED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
  'NO_SHOW'
] as const

export type EventStatus = (typeof EVENT_STATUSES)[number]

export const EVENT_ACTIVE_STATUSES: readonly EventStatus[] = [
  'DRAFT',
  'REQUESTED',
  'CONFIRMED',
  'IN_PROGRESS'
]

export const EVENT_PRIORITIES = ['LOW', 'NORMAL', 'HIGH', 'URGENT'] as const
export type EventPriority = (typeof EVENT_PRIORITIES)[number]

export const CALENDAR_TYPES = ['INSTITUTIONAL', 'PROFESSIONAL', 'PERSONAL', 'OTHER'] as const
export type CalendarType = (typeof CALENDAR_TYPES)[number]

export const PARTICIPANT_TYPES = ['INTERNAL', 'PERSON', 'EXTERNAL', 'GUEST'] as const
export type ParticipantType = (typeof PARTICIPANT_TYPES)[number]

export const PARTICIPANT_STATUSES = ['PENDING', 'ACCEPTED', 'DECLINED', 'TENTATIVE'] as const
export type ParticipantStatus = (typeof PARTICIPANT_STATUSES)[number]

export const LOCATION_TYPES = ['ROOM', 'OFFICE', 'AUDITORIUM', 'EXTERNAL', 'ONLINE', 'OTHER'] as const
export type LocationType = (typeof LOCATION_TYPES)[number]

export const MEETING_REQUEST_STATUSES = [
  'PENDING',
  'APPROVED',
  'DECLINED',
  'CANCELLED',
  'EXPIRED'
] as const
export type MeetingRequestStatus = (typeof MEETING_REQUEST_STATUSES)[number]

export const USER_STATUSES = ['PENDING', 'ACTIVE', 'SUSPENDED', 'INACTIVE'] as const
export type UserStatus = (typeof USER_STATUSES)[number]

export const PERSON_STATUSES = ['ACTIVE', 'INACTIVE'] as const
export type PersonStatus = (typeof PERSON_STATUSES)[number]

export const CALENDAR_STATUSES = ['ACTIVE', 'INACTIVE', 'ARCHIVED'] as const
export type CalendarStatus = (typeof CALENDAR_STATUSES)[number]

export const HISTORY_ACTIONS = [
  'EVENT_CREATED',
  'EVENT_UPDATED',
  'EVENT_CONFIRMED',
  'EVENT_POSTPONED',
  'EVENT_RESCHEDULED',
  'EVENT_CANCELLED',
  'EVENT_COMPLETED',
  'EVENT_STARTED',
  'EVENT_RESTORED',
  'PARTICIPANT_ADDED',
  'PARTICIPANT_UPDATED',
  'PARTICIPANT_REMOVED',
  'MEETING_REQUEST_CREATED',
  'MEETING_REQUEST_APPROVED',
  'MEETING_REQUEST_DECLINED'
] as const

export type HistoryAction = (typeof HISTORY_ACTIONS)[number]

export const PERMISSIONS = [
  'calendar:read',
  'calendar:create',
  'calendar:update',
  'calendar:delete',
  'event:read',
  'event:create',
  'event:update',
  'event:cancel',
  'event:reschedule',
  'event:postpone',
  'event:complete',
  'meeting:create',
  'meeting:update',
  'meeting:cancel',
  'meeting:reschedule',
  'user:read',
  'user:create',
  'user:update',
  'user:delete',
  'people:read',
  'people:create',
  'people:update',
  'people:delete',
  'location:read',
  'location:create',
  'location:update',
  'location:delete',
  'availability:read',
  'meeting-request:create',
  'meeting-request:approve',
  'meeting-request:read',
  'audit:read',
  'role:read',
  'role:create',
  'role:update'
] as const

export type PermissionKey = (typeof PERMISSIONS)[number]

export const ROLE_KEYS = ['SUPER_ADMIN', 'ADMIN', 'EXECUTIVE', 'SECRETARY', 'RECEPTIONIST', 'MEMBER'] as const
export type RoleKey = (typeof ROLE_KEYS)[number]

export const ERROR_CODES = [
  'AUTH_INVALID_CREDENTIALS',
  'AUTH_EMAIL_ALREADY_EXISTS',
  'AUTH_SESSION_EXPIRED',
  'AUTH_UNAUTHORIZED',
  'AUTH_TOO_MANY_ATTEMPTS',
  'AUTH_INVALID_TOKEN',
  'AUTH_PASSWORD_MISMATCH',
  'VALIDATION_INVALID_DATA',
  'USER_NOT_FOUND',
  'USER_ALREADY_EXISTS',
  'ORGANIZATION_NOT_FOUND',
  'ORGANIZATION_ACCESS_DENIED',
  'CALENDAR_NOT_FOUND',
  'CALENDAR_ACCESS_DENIED',
  'EVENT_NOT_FOUND',
  'EVENT_CONFLICT',
  'EVENT_ALREADY_CANCELLED',
  'EVENT_INVALID_STATUS',
  'EVENT_INVALID_DURATION',
  'EVENT_INVALID_MARGIN',
  'EVENT_INVALID_TRANSITION',
  'EVENT_IN_PAST',
  'EVENT_CONCURRENT_MODIFICATION',
  'EVENT_ALREADY_EXISTS',
  'MEETING_NOT_FOUND',
  'MEETING_REQUEST_NOT_FOUND',
  'MEETING_REQUEST_INVALID_STATUS',
  'PARTICIPANT_NOT_FOUND',
  'PARTICIPANT_ALREADY_EXISTS',
  'LOCATION_NOT_FOUND',
  'LOCATION_IN_USE',
  'AVAILABILITY_CONFLICT',
  'AVAILABILITY_INSUFFICIENT',
  'ROLE_NOT_FOUND',
  'PERMISSION_DENIED',
  'PERMISSION_NOT_FOUND',
  'RATE_LIMIT_EXCEEDED',
  'UNIQUE_CONSTRAINT_VIOLATION',
  'NOT_FOUND',
  'BAD_REQUEST',
  'INTERNAL_SERVER_ERROR'
] as const

export type ErrorCode = (typeof ERROR_CODES)[number]

export interface ApiMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ApiSuccess<T> {
  success: true
  data: T
  meta?: ApiMeta
}

export interface ApiErrorBody {
  code: string
  message: string
  details?: unknown
  requestId?: string
}

export interface ApiFailure {
  success: false
  error: ApiErrorBody
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}