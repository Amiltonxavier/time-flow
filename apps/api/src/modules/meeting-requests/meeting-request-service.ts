import type { MeetingRequest } from '@prisma/client'
import { prisma } from '../../config/database.js'
import {
  AuthorizationError,
  ConflictError,
  NotFoundError
} from '../../shared/errors/app-error.js'
import { meetingRequestRepository } from './meeting-request-repository.js'
import { calendarRepository } from '../calendars/calendar-repository.js'
import { eventRepository } from '../events/event-repository.js'
import { eventHistoryService } from '../event-history/event-history-service.js'
import { auditService } from '../audit-logs/audit-service.js'
import { calculateOccupation, overlaps } from '../events/event-occupation.js'
import { permissionService } from '../roles/permission-service.js'

export class MeetingRequestService {
  async list(organizationId: string, filters: {
    status?: string
    calendarId?: string
    skip: number
    take: number
  }): Promise<{ rows: MeetingRequest[]; total: number }> {
    await meetingRequestRepository.expirePending()
    return meetingRequestRepository.list(organizationId, filters)
  }

  async getById(organizationId: string, id: string): Promise<MeetingRequest> {
    const request = await meetingRequestRepository.findById(organizationId, id)
    if (!request) throw new NotFoundError('MEETING_REQUEST_NOT_FOUND', 'Pedido de reunião não encontrado.')
    if (request.status === 'PENDING' && request.expiresAt && request.expiresAt < new Date()) {
      await meetingRequestRepository.updateStatus(id, 'EXPIRED')
    }
    return meetingRequestRepository.findById(organizationId, id) as unknown as MeetingRequest
  }

  async create(data: {
    organizationId: string
    requesterId: string
    calendarId: string
    title: string
    description?: string
    requestedStartAt: Date
    requestedEndAt: Date
    suggestedSlots?: Array<{ startAt: string; endAt: string }>
    expiresAt?: Date
  }): Promise<MeetingRequest> {
    const calendar = await calendarRepository.findById(data.organizationId, data.calendarId)
    if (!calendar) throw new NotFoundError('CALENDAR_NOT_FOUND', 'Agenda não encontrada.')

    if (data.requestedStartAt.getTime() < Date.now()) {
      throw new ConflictError('EVENT_IN_PAST', 'O horário solicitado já passou.')
    }

    const request = await meetingRequestRepository.create({
      ...data,
      suggestedSlots: data.suggestedSlots ? (data.suggestedSlots as never) : undefined
    })

    await auditService.record({
      organizationId: data.organizationId,
      actorId: data.requesterId,
      action: 'MEETING_REQUEST_CREATE',
      resource: 'MeetingRequest',
      resourceId: request.id,
      metadata: { calendarId: data.calendarId, requestedStartAt: data.requestedStartAt, requestedEndAt: data.requestedEndAt }
    })

    return request
  }

  private async assertCanDecide(_organizationId: string, calendarId: string, actorId: string): Promise<void> {
    const isSuperAdmin = await permissionService.isSuperAdmin(actorId)
    if (isSuperAdmin) return
    const scope = await calendarRepository.getAccessScope(calendarId, actorId)
    if (scope !== 'write') {
      throw new AuthorizationError('Sem permissão para decidir pedidos nesta agenda.')
    }
  }

  private async checkRequestConflicts(_requestId: string, calendarId: string, startAt: Date, endAt: Date): Promise<void> {
    const calendar = await prisma.calendar.findUnique({ where: { id: calendarId }, select: { personId: true, organizationId: true } })
    if (!calendar) throw new NotFoundError('CALENDAR_NOT_FOUND', 'Agenda não encontrada.')

    const personCalendars = await prisma.calendar.findMany({
      where: { personId: calendar.personId, deletedAt: null },
      select: { id: true }
    })

    const events = await prisma.event.findMany({
      where: {
        organizationId: calendar.organizationId,
        calendarId: { in: personCalendars.map((c) => c.id) },
        deletedAt: null,
        status: { in: ['DRAFT', 'REQUESTED', 'CONFIRMED', 'IN_PROGRESS'] },
        endAt: { gte: startAt },
        startAt: { lte: endAt }
      },
      select: {
        id: true,
        title: true,
        startAt: true,
        endAt: true,
        preparationMargin: true,
        delayMargin: true,
        closingMargin: true,
        allowsOverlap: true
      }
    })

    const candidate = calculateOccupation(startAt, endAt, { preparationMargin: 0, delayMargin: 0, closingMargin: 0 })
    const conflicts = events
      .filter((e) => !e.allowsOverlap)
      .filter((e) => {
        const occupation = calculateOccupation(e.startAt, e.endAt, {
          preparationMargin: e.preparationMargin,
          delayMargin: e.delayMargin,
          closingMargin: e.closingMargin
        })
        return overlaps(candidate, occupation)
      })

    if (conflicts.length > 0) {
      throw new ConflictError(
        'EVENT_CONFLICT',
        'O horário solicitado entra em conflito com compromissos existentes.',
        conflicts.map((c) => ({ eventId: c.id, title: c.title }))
      )
    }
  }

  async approve(organizationId: string, id: string, actorId: string, meta: { ip?: string; userAgent?: string }): Promise<MeetingRequest> {
    const request = await this.getById(organizationId, id)
    if (request.status !== 'PENDING') {
      throw new ConflictError('MEETING_REQUEST_INVALID_STATUS', 'Apenas pedidos PENDING podem ser aprovados.')
    }
    await this.assertCanDecide(organizationId, request.calendarId, actorId)
    await this.checkRequestConflicts(id, request.calendarId, request.requestedStartAt, request.requestedEndAt)

    await prisma.$transaction(async (tx) => {
      await eventRepository.lockCalendar(tx, request.calendarId)
      // re-verificar conflito dentro do lock
      await this.checkRequestConflicts(id, request.calendarId, request.requestedStartAt, request.requestedEndAt)

      const event = await eventRepository.create(tx, {
        organizationId,
        calendarId: request.calendarId,
        title: request.title,
        description: request.description ?? null,
        type: 'MEETING',
        status: 'CONFIRMED',
        startAt: request.requestedStartAt,
        endAt: request.requestedEndAt,
        createdBy: actorId,
        version: 1
      })

      await meetingRequestRepository.updateStatus(id, 'APPROVED', {
        decidedBy: actorId,
        decidedAt: new Date(),
        eventId: event.id
      }, tx)

      await eventHistoryService.record({
        tx,
        organizationId,
        eventId: event.id,
        actorId,
        action: 'EVENT_CREATED',
        reason: `Aprovado do pedido de reunião ${id}`,
        to: { title: event.title, type: event.type, startAt: event.startAt, endAt: event.endAt }
      })

      await auditService.record({
        organizationId,
        actorId,
        action: 'MEETING_REQUEST_APPROVE',
        resource: 'MeetingRequest',
        resourceId: id,
        metadata: { eventId: event.id },
        ip: meta.ip,
        userAgent: meta.userAgent
      })
    })

    const updated = await meetingRequestRepository.findById(organizationId, id)
    return updated as unknown as MeetingRequest
  }

  async decline(organizationId: string, id: string, actorId: string, reason: string, meta: { ip?: string; userAgent?: string }): Promise<MeetingRequest> {
    const request = await this.getById(organizationId, id)
    if (request.status !== 'PENDING') {
      throw new ConflictError('MEETING_REQUEST_INVALID_STATUS', 'Apenas pedidos PENDING podem ser recusados.')
    }
    await this.assertCanDecide(organizationId, request.calendarId, actorId)

    await meetingRequestRepository.updateStatus(id, 'DECLINED', {
      decisionReason: reason,
      decidedBy: actorId,
      decidedAt: new Date()
    })

    await auditService.record({
      organizationId,
      actorId,
      action: 'MEETING_REQUEST_DECLINE',
      resource: 'MeetingRequest',
      resourceId: id,
      metadata: { reason },
      ip: meta.ip,
      userAgent: meta.userAgent
    })

    const updated = await meetingRequestRepository.findById(organizationId, id)
    return updated as unknown as MeetingRequest
  }

  async reschedule(organizationId: string, id: string, actorId: string, data: {
    requestedStartAt: Date
    requestedEndAt: Date
    suggestedSlots?: Array<{ startAt: string; endAt: string }>
  }, meta: { ip?: string; userAgent?: string }): Promise<MeetingRequest> {
    const request = await this.getById(organizationId, id)
    if (request.status !== 'PENDING') {
      throw new ConflictError('MEETING_REQUEST_INVALID_STATUS', 'Apenas pedidos PENDING podem ser reagendados.')
    }

    await meetingRequestRepository.reschedule(
      id,
      data.requestedStartAt,
      data.requestedEndAt,
      data.suggestedSlots ? (data.suggestedSlots as never) : undefined
    )

    await auditService.record({
      organizationId,
      actorId,
      action: 'MEETING_REQUEST_RESCHEDULE',
      resource: 'MeetingRequest',
      resourceId: id,
      metadata: { requestedStartAt: data.requestedStartAt, requestedEndAt: data.requestedEndAt },
      ip: meta.ip,
      userAgent: meta.userAgent
    })

    const updated = await meetingRequestRepository.findById(organizationId, id)
    return updated as unknown as MeetingRequest
  }

  async cancel(organizationId: string, id: string, actorId: string, meta: { ip?: string; userAgent?: string }): Promise<MeetingRequest> {
    const request = await this.getById(organizationId, id)
    if (request.status !== 'PENDING') {
      throw new ConflictError('MEETING_REQUEST_INVALID_STATUS', 'Apenas pedidos PENDING podem ser cancelados.')
    }
    if (request.requesterId !== actorId) {
      const isSuperAdmin = await permissionService.isSuperAdmin(actorId)
      if (!isSuperAdmin) {
        throw new AuthorizationError('Apenas o solicitante pode cancelar o pedido.')
      }
    }

    await meetingRequestRepository.updateStatus(id, 'CANCELLED', {
      decidedBy: actorId,
      decidedAt: new Date()
    })

    await auditService.record({
      organizationId,
      actorId,
      action: 'MEETING_REQUEST_CANCEL',
      resource: 'MeetingRequest',
      resourceId: id,
      ip: meta.ip,
      userAgent: meta.userAgent
    })

    const updated = await meetingRequestRepository.findById(organizationId, id)
    return updated as unknown as MeetingRequest
  }
}

export const meetingRequestService = new MeetingRequestService()