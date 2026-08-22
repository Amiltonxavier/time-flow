export interface WorkingHoursEntry {
  dayOfWeek: number
  startMinutes: number
  endMinutes: number
}

export interface CreateCalendarPayload {
  personId: string
  name: string
  type?: string
  timezone?: string
  color?: string
  isDefault?: boolean
}

export interface UpdateCalendarPayload {
  name?: string
  type?: string
  timezone?: string
  color?: string | null
  isDefault?: boolean
  status?: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED'
}

export interface GrantCalendarAccessPayload {
  userId: string
  scope: 'read' | 'write'
}