import type { CalendarEvent } from '@/shared/types/api-types'
import { EVENT_STATUSES } from '@timeflow/types'

export type EventOperation =
  | 'confirm'
  | 'start'
  | 'complete'
  | 'cancel'
  | 'postpone'
  | 'reschedule'
  | 'edit'
  | 'delete'

const TERMINAL_STATUSES = ['COMPLETED', 'CANCELLED', 'NO_SHOW']

export function isTerminal(status: string): boolean {
  return TERMINAL_STATUSES.includes(status)
}

export function canEdit(event: CalendarEvent): boolean {
  return !isTerminal(event.status)
}

export function allowedOperations(event: CalendarEvent): EventOperation[] {
  if (isTerminal(event.status)) return []
  const ops: EventOperation[] = []
  if (event.status === 'DRAFT' || event.status === 'REQUESTED') ops.push('confirm')
  if (event.status === 'CONFIRMED' || event.status === 'DRAFT' || event.status === 'REQUESTED') ops.push('start')
  if (event.status === 'CONFIRMED' || event.status === 'IN_PROGRESS') ops.push('complete')
  if (event.status === 'CONFIRMED' || event.status === 'IN_PROGRESS' || event.status === 'DRAFT' || event.status === 'REQUESTED') {
    ops.push('postpone', 'reschedule')
  }
  if (event.status !== 'CANCELLED') ops.push('cancel')
  ops.push('edit')
  if (!event.cancelledAt) ops.push('delete')
  return ops
}

export function operationLabel(operation: EventOperation): string {
  const labels: Record<EventOperation, string> = {
    confirm: 'Confirmar',
    start: 'Iniciar',
    complete: 'Concluir',
    cancel: 'Cancelar',
    postpone: 'Postergar',
    reschedule: 'Reagendar',
    edit: 'Editar',
    delete: 'Eliminar'
  }
  return labels[operation]
}

export function operationRequiresReason(operation: EventOperation): boolean {
  return operation === 'cancel' || operation === 'postpone' || operation === 'reschedule'
}

export { EVENT_STATUSES }