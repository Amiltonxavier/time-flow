import type { EventStatus } from '@timeflow/types'
import { ConflictError } from '../../shared/errors/app-error.js'

export const ALLOWED_TRANSITIONS: Record<EventStatus, EventStatus[]> = {
  DRAFT: ['REQUESTED', 'CONFIRMED', 'CANCELLED'],
  REQUESTED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW'],
  IN_PROGRESS: ['COMPLETED', 'NO_SHOW', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: []
}

export function canTransition(from: EventStatus, to: EventStatus): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false
}

export function assertTransition(from: EventStatus, to: EventStatus, action: string): void {
  if (!canTransition(from, to)) {
    throw new ConflictError(
      'EVENT_INVALID_TRANSITION',
      `Não é possível ${action} um evento no estado ${from}.`
    )
  }
}

export function assertMutable(status: EventStatus): void {
  if (status === 'CANCELLED' || status === 'COMPLETED' || status === 'NO_SHOW') {
    throw new ConflictError(
      'EVENT_INVALID_STATUS',
      `Eventos no estado ${status} não podem ser alterados.`
    )
  }
}