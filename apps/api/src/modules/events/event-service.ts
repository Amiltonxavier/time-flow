import type { Event } from '@prisma/client'
import type { EventStatus } from '@timeflow/types'
import {
  AuthorizationError,
  BadRequestError,
  ConflictError,
  NotFoundError
} from '../../shared/errors/app-error.js'
import { prisma } from '../../config/database.js'
import { eventRepository, type Tx } from './event-repository.js'
import { calculateOccupation, overlaps, type EventMargins } from './event-occupation.js'
import { assertMutable, assertTransition } from './event-state-machine.js'
import { eventHistoryService } from '../event-history/event-history-service.js'
import { auditService } from '../audit-logs/audit-service.js'
import { calendarRepository } from '../calendars/calendar-repository.js'
import { permissionService } from '../roles/permission-service.js'
import { toISO } from '../../shared/utils/date-time.js'
import type { CreateEventBody, UpdateEventBody } from './event-schemas.js'

function assertEventInFuture(startAt: Date): void {
  if (startAt.getTime() < Date.now()) {
    throw new BadRequestError('EVENT_IN_PAST', 'Não é possível criar ou agendar um evento no passado.')
  }
}

export class EventService {
  private async assertCalendarAccess(
    organizationId: string,
    calendarId: string,
    actorId: string,
    scope: 'read' | 'write'
  ): Promise<void> {
    const calendar = await calendarRepository.findById(organizationId, calendarId)
    if (!calendar) {
      throw new NotFoundError('CALENDAR_NOT_FOUND', 'Agenda não encontrada.')
    }
    const isSuperAdmin = await permissionService.isSuperAdmin(actorId)
    if (isSuperAdmin) return
    const accessScope = await calendarRepository.getAccessScope(calendarId, actorId)
    if (scope === 'write' && accessScope !== 'write') {
      throw new AuthorizationError('Sem permissão de escrita nesta agenda.')
    }
    if (scope === 'read' && accessScope === null) {
      throw new AuthorizationError('Sem permissão de leitura nesta agenda.')
    }
  }

  /** Verifica conflitos da pessoa (todas as agendas) com o novo intervalo. */
  private async findConflicts(
    tx: Tx | typeof prisma,
    calendarId: string,
    startAt: Date,
    endAt: Date,
    margins: EventMargins,
    ignoreEventId?: string
  ): Promise<Array<{ eventId: string; title: string; from: Date; until: Date }>> {
    const candidate = calculateOccupation(startAt, endAt, margins)
    const overlapping = await eventRepository.findOverlappingForCalendar(
      tx,
      calendarId,
      candidate.from,
      candidate.until,
      ignoreEventId
    )
    const conflicts: Array<{ eventId: string; title: string; from: Date; until: Date }> = []
    for (const event of overlapping) {
      if (event.allowsOverlap) continue
      const occupation = calculateOccupation(event.startAt, event.endAt, {
        preparationMargin: event.preparationMargin,
        delayMargin: event.delayMargin,
        closingMargin: event.closingMargin
      })
      if (overlaps(candidate, occupation)) {
        conflicts.push({
          eventId: event.id,
          title: event.title,
          from: occupation.from,
          until: occupation.until
        })
      }
    }
    return conflicts
  }

  async create(
    data: CreateEventBody & { organizationId: string; createdBy: string; ip?: string; userAgent?: string }
  ): Promise<Event> {
    const startAt = new Date(data.startAt)
    const endAt = new Date(data.endAt)
    assertEventInFuture(startAt)

    const margins: EventMargins = {
      preparationMargin: data.preparationMargin,
      delayMargin: data.delayMargin,
      closingMargin: data.closingMargin
    }

    return prisma.$transaction(async (tx) => {
      await this.assertCalendarAccess(data.organizationId, data.calendarId, data.createdBy, 'write')
      await eventRepository.lockCalendar(tx, data.calendarId)

      if (!data.allowsOverlap) {
        const conflicts = await this.findConflicts(tx, data.calendarId, startAt, endAt, margins)
        if (conflicts.length > 0) {
          throw new ConflictError(
            'EVENT_CONFLICT',
            'Este horário entra em conflito com outro compromisso.',
            conflicts.map((c) => ({
              eventId: c.eventId,
              title: c.title,
              conflictFrom: toISO(c.from),
              conflictUntil: toISO(c.until)
            }))
          )
        }
      }

      const event = await eventRepository.create(tx, {
        organizationId: data.organizationId,
        calendarId: data.calendarId,
        locationId: data.locationId ?? null,
        title: data.title,
        description: data.description ?? null,
        type: data.type,
        status: 'DRAFT',
        startAt,
        endAt,
        estimatedDuration: data.estimatedDuration ?? null,
        preparationMargin: data.preparationMargin,
        delayMargin: data.delayMargin,
        closingMargin: data.closingMargin,
        priority: data.priority,
        isPrivate: data.isPrivate,
        allowsOverlap: data.allowsOverlap,
        createdBy: data.createdBy,
        version: 1
      })

      await eventHistoryService.record({
        tx,
        organizationId: data.organizationId,
        eventId: event.id,
        actorId: data.createdBy,
        action: 'EVENT_CREATED',
        to: { title: event.title, type: event.type, startAt: event.startAt, endAt: event.endAt }
      })

      await auditService.record({
        organizationId: data.organizationId,
        actorId: data.createdBy,
        action: 'EVENT_CREATE',
        resource: 'Event',
        resourceId: event.id,
        metadata: { type: event.type, startAt: event.startAt, endAt: event.endAt },
        ip: data.ip,
        userAgent: data.userAgent
      })

      return event
    })
  }

  async getById(organizationId: string, id: string, actorId: string): Promise<Event> {
    const event = await eventRepository.findById(organizationId, id)
    if (!event) throw new NotFoundError('EVENT_NOT_FOUND', 'Evento não encontrado.')

    const isSuperAdmin = await permissionService.isSuperAdmin(actorId)
    const scope = await calendarRepository.getAccessScope(event.calendarId, actorId)
    const canReveal = isSuperAdmin || scope === 'write'

    if (event.isPrivate && !canReveal) {
      return {
        ...event,
        title: 'Indisponível',
        description: null,
        participants: [],
        location: null
      } as Event
    }
    return event
  }

  async update(
    organizationId: string,
    id: string,
    actorId: string,
    data: UpdateEventBody,
    meta: { ip?: string; userAgent?: string }
  ): Promise<Event> {
    return prisma.$transaction(async (tx) => {
      const event = await tx.event.findFirst({ where: { id, organizationId, deletedAt: null } })
      if (!event) throw new NotFoundError('EVENT_NOT_FOUND', 'Evento não encontrado.')

      await this.assertCalendarAccess(organizationId, event.calendarId, actorId, 'write')
      await eventRepository.lockCalendar(tx, event.calendarId)
      assertMutable(event.status)

      if (data.type && event.status !== 'DRAFT' && event.status !== 'REQUESTED') {
        throw new ConflictError('EVENT_INVALID_STATUS', 'O tipo de evento só pode ser alterado em estado DRAFT ou REQUESTED.')
      }

      const hasTimeChange = false
      void hasTimeChange

      const updated = await eventRepository.update(tx, id, {
        ...(data.title ? { title: data.title } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.locationId !== undefined ? { locationId: data.locationId } : {}),
        ...(data.type ? { type: data.type } : {}),
        ...(data.priority ? { priority: data.priority } : {}),
        ...(data.isPrivate !== undefined ? { isPrivate: data.isPrivate } : {}),
        ...(data.allowsOverlap !== undefined ? { allowsOverlap: data.allowsOverlap } : {}),
        ...(data.estimatedDuration !== undefined ? { estimatedDuration: data.estimatedDuration } : {}),
        ...(data.preparationMargin !== undefined ? { preparationMargin: data.preparationMargin } : {}),
        ...(data.delayMargin !== undefined ? { delayMargin: data.delayMargin } : {}),
        ...(data.closingMargin !== undefined ? { closingMargin: data.closingMargin } : {})
      }, event.version)

      if (!updated) {
        throw new ConflictError('EVENT_CONCURRENT_MODIFICATION', 'O evento foi modificado por outra operação. Recarregue e tente novamente.')
      }

      await eventHistoryService.record({
        tx,
        organizationId,
        eventId: id,
        actorId,
        action: 'EVENT_UPDATED',
        from: { title: event.title, type: event.type },
        to: { title: updated.title, type: updated.type }
      })

      await auditService.record({
        organizationId,
        actorId,
        action: 'EVENT_UPDATE',
        resource: 'Event',
        resourceId: id,
        metadata: { fields: Object.keys(data) },
        ip: meta.ip,
        userAgent: meta.userAgent
      })

      return updated
    })
  }

  private async transition(
    organizationId: string,
    id: string,
    actorId: string,
    action:
      | { op: 'confirm'; reason?: string }
      | { op: 'postpone'; newStartAt: string; newEndAt: string; reason: string }
      | { op: 'reschedule'; newStartAt: string; newEndAt: string; reason: string }
      | { op: 'cancel'; reason: string }
      | { op: 'complete' }
      | { op: 'start' },
    meta: { ip?: string; userAgent?: string }
  ): Promise<Event> {
    return prisma.$transaction(async (tx) => {
      const event = await tx.event.findFirst({ where: { id, organizationId, deletedAt: null } })
      if (!event) throw new NotFoundError('EVENT_NOT_FOUND', 'Evento não encontrado.')

      await this.assertCalendarAccess(organizationId, event.calendarId, actorId, 'write')
      await eventRepository.lockCalendar(tx, event.calendarId)

      let nextStatus: EventStatus
      let historyAction: 'EVENT_CONFIRMED' | 'EVENT_POSTPONED' | 'EVENT_RESCHEDULED' | 'EVENT_CANCELLED' | 'EVENT_COMPLETED' | 'EVENT_STARTED' = 'EVENT_CONFIRMED'
      let reason: string | null = null
      let updateData: Record<string, unknown> = {}

      switch (action.op) {
        case 'confirm':
          nextStatus = 'CONFIRMED'
          historyAction = 'EVENT_CONFIRMED'
          assertTransition(event.status, nextStatus, 'confirmar')
          break

        case 'postpone': {
          const newStart = new Date(action.newStartAt)
          const newEnd = new Date(action.newEndAt)
          assertEventInFuture(newStart)
          nextStatus = event.status
          historyAction = 'EVENT_POSTPONED'
          reason = action.reason

          if (!event.allowsOverlap) {
            const conflicts = await this.findConflicts(tx, event.calendarId, newStart, newEnd, {
              preparationMargin: event.preparationMargin,
              delayMargin: event.delayMargin,
              closingMargin: event.closingMargin
            }, event.id)
            if (conflicts.length > 0) {
              throw new ConflictError(
                'EVENT_CONFLICT',
                'O novo horário entra em conflito com outro compromisso.',
                conflicts.map((c) => ({ eventId: c.eventId, title: c.title }))
              )
            }
          }
          updateData = { startAt: newStart, endAt: newEnd, postponeReason: action.reason }
          break
        }

        case 'reschedule': {
          const newStart = new Date(action.newStartAt)
          const newEnd = new Date(action.newEndAt)
          assertEventInFuture(newStart)
          nextStatus = event.status
          historyAction = 'EVENT_RESCHEDULED'
          reason = action.reason

          if (!event.allowsOverlap) {
            const conflicts = await this.findConflicts(tx, event.calendarId, newStart, newEnd, {
              preparationMargin: event.preparationMargin,
              delayMargin: event.delayMargin,
              closingMargin: event.closingMargin
            }, event.id)
            if (conflicts.length > 0) {
              throw new ConflictError(
                'EVENT_CONFLICT',
                'O novo horário entra em conflito com outro compromisso.',
                conflicts.map((c) => ({ eventId: c.eventId, title: c.title }))
              )
            }
          }
          updateData = { startAt: newStart, endAt: newEnd, rescheduleReason: action.reason }
          break
        }

        case 'cancel':
          nextStatus = 'CANCELLED'
          historyAction = 'EVENT_CANCELLED'
          reason = action.reason
          assertTransition(event.status, nextStatus, 'cancelar')
          updateData = {
            cancellationReason: action.reason,
            cancelledAt: new Date(),
            cancelledBy: actorId
          }
          break

        case 'complete':
          nextStatus = 'COMPLETED'
          historyAction = 'EVENT_COMPLETED'
          assertTransition(event.status, nextStatus, 'concluir')
          updateData = { completedAt: new Date(), completedBy: actorId }
          break

        case 'start':
          nextStatus = 'IN_PROGRESS'
          historyAction = 'EVENT_STARTED'
          assertTransition(event.status, nextStatus, 'iniciar')
          break
      }

      const updated = await eventRepository.update(tx, id, { ...updateData, status: nextStatus } as never, event.version)
      if (!updated) {
        throw new ConflictError('EVENT_CONCURRENT_MODIFICATION', 'O evento foi modificado por outra operação. Recarregue e tente novamente.')
      }

      const fromJson = {
        status: event.status,
        ...(action.op === 'postpone' || action.op === 'reschedule'
          ? { startAt: event.startAt, endAt: event.endAt }
          : {})
      }
      const toJson = {
        status: nextStatus,
        ...(action.op === 'postpone' || action.op === 'reschedule'
          ? { startAt: updated.startAt, endAt: updated.endAt }
          : {})
      }

      await eventHistoryService.record({
        tx,
        organizationId,
        eventId: id,
        actorId,
        action: historyAction,
        from: fromJson,
        to: toJson,
        reason
      })

      await auditService.record({
        organizationId,
        actorId,
        action: `EVENT_${action.op.toUpperCase()}`,
        resource: 'Event',
        resourceId: id,
        metadata: { from: fromJson, to: toJson },
        ip: meta.ip,
        userAgent: meta.userAgent
      })

      return updated
    })
  }

  confirm(organizationId: string, id: string, actorId: string, reason: string | undefined, meta: { ip?: string; userAgent?: string }) {
    return this.transition(organizationId, id, actorId, { op: 'confirm', reason }, meta)
  }

  postpone(organizationId: string, id: string, actorId: string, body: { newStartAt: string; newEndAt: string; reason: string }, meta: { ip?: string; userAgent?: string }) {
    return this.transition(organizationId, id, actorId, { op: 'postpone', ...body }, meta)
  }

  reschedule(organizationId: string, id: string, actorId: string, body: { newStartAt: string; newEndAt: string; reason: string }, meta: { ip?: string; userAgent?: string }) {
    return this.transition(organizationId, id, actorId, { op: 'reschedule', ...body }, meta)
  }

  cancel(organizationId: string, id: string, actorId: string, reason: string, meta: { ip?: string; userAgent?: string }) {
    return this.transition(organizationId, id, actorId, { op: 'cancel', reason }, meta)
  }

  complete(organizationId: string, id: string, actorId: string, meta: { ip?: string; userAgent?: string }) {
    return this.transition(organizationId, id, actorId, { op: 'complete' }, meta)
  }

  start(organizationId: string, id: string, actorId: string, meta: { ip?: string; userAgent?: string }) {
    return this.transition(organizationId, id, actorId, { op: 'start' }, meta)
  }

  async list(
    organizationId: string,
    filters: {
      calendarId?: string
      personId?: string
      from?: Date
      to?: Date
      type?: string
      status?: string
      locationId?: string
      skip: number
      take: number
    },
    actorId: string
  ): Promise<{ rows: Event[]; total: number }> {
    const result = await eventRepository.list(organizationId, filters)
    const isSuperAdmin = await permissionService.isSuperAdmin(actorId)

    const masked = await Promise.all(
      result.rows.map(async (event) => {
        if (!event.isPrivate || isSuperAdmin) return event
        const scope = await calendarRepository.getAccessScope(event.calendarId, actorId)
        if (scope === 'write') return event
        return {
          ...event,
          title: 'Indisponível',
          description: null,
          participants: []
        } as Event
      })
    )

    return { rows: masked, total: result.total }
  }

  async softDelete(
    organizationId: string,
    id: string,
    actorId: string,
    meta: { ip?: string; userAgent?: string }
  ): Promise<void> {
    return prisma.$transaction(async (tx) => {
      const event = await tx.event.findFirst({ where: { id, organizationId, deletedAt: null } })
      if (!event) throw new NotFoundError('EVENT_NOT_FOUND', 'Evento não encontrado.')

      await this.assertCalendarAccess(organizationId, event.calendarId, actorId, 'write')
      await eventRepository.lockCalendar(tx, event.calendarId)

      await eventRepository.softDelete(tx, id)

      await eventHistoryService.record({
        tx,
        organizationId,
        eventId: id,
        actorId,
        action: 'EVENT_CANCELLED',
        from: { status: event.status },
        to: { status: 'CANCELLED', deleted: true },
        reason: 'Evento eliminado (soft delete)'
      })

      await auditService.record({
        organizationId,
        actorId,
        action: 'EVENT_DELETE',
        resource: 'Event',
        resourceId: id,
        ip: meta.ip,
        userAgent: meta.userAgent
      })
    })
  }

  async getNext(organizationId: string, calendarId: string, actorId: string): Promise<Event | null> {
    const event = await eventRepository.findNext(organizationId, calendarId, new Date())
    if (!event) return null
    const isSuperAdmin = await permissionService.isSuperAdmin(actorId)
    if (event.isPrivate && !isSuperAdmin) {
      const scope = await calendarRepository.getAccessScope(event.calendarId, actorId)
      if (scope !== 'write') {
        return { ...event, title: 'Indisponível', description: null } as Event
      }
    }
    return event
  }
}

export const eventService = new EventService()