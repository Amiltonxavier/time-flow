import type { Participant } from '@prisma/client'
import { prisma } from '../../config/database.js'
import { ConflictError, NotFoundError } from '../../shared/errors/app-error.js'
import { participantRepository } from './participant-repository.js'
import { eventRepository } from '../events/event-repository.js'
import { eventHistoryService } from '../event-history/event-history-service.js'
import { auditService } from '../audit-logs/audit-service.js'
import { calendarRepository } from '../calendars/calendar-repository.js'
import { permissionService } from '../roles/permission-service.js'

export class ParticipantService {
  async list(organizationId: string, eventId: string): Promise<Participant[]> {
    return participantRepository.listByEvent(organizationId, eventId)
  }

  private async assertCanManage(organizationId: string, eventId: string, actorId: string): Promise<void> {
    const event = await eventRepository.findById(organizationId, eventId)
    if (!event) throw new NotFoundError('EVENT_NOT_FOUND', 'Evento não encontrado.')
    const isSuperAdmin = await permissionService.isSuperAdmin(actorId)
    if (isSuperAdmin) return
    const scope = await calendarRepository.getAccessScope(event.calendarId, actorId)
    if (scope !== 'write') {
      throw new NotFoundError('EVENT_NOT_FOUND', 'Evento não encontrado.')
    }
  }

  async add(
    organizationId: string,
    eventId: string,
    actorId: string,
    data: {
      personId?: string
      name?: string
      email?: string
      type: string
      role?: string
      status: string
    },
    meta: { ip?: string; userAgent?: string }
  ): Promise<Participant> {
    await this.assertCanManage(organizationId, eventId, actorId)

    if (data.personId) {
      const existing = await participantRepository.findByPerson(organizationId, eventId, data.personId)
      if (existing) {
        throw new ConflictError('PARTICIPANT_ALREADY_EXISTS', 'Este participante já está associado ao evento.')
      }
    }
    if (data.email) {
      const existing = await participantRepository.findByEmail(organizationId, eventId, data.email)
      if (existing) {
        throw new ConflictError('PARTICIPANT_ALREADY_EXISTS', 'Este participante já está associado ao evento.')
      }
    }

    const participant = await prisma.$transaction(async (tx) => {
      const created = await participantRepository.create({
        organizationId,
        eventId,
        personId: data.personId,
        name: data.name,
        email: data.email,
        type: data.type,
        role: data.role,
        status: data.status
      })

      await eventHistoryService.record({
        tx,
        organizationId,
        eventId,
        actorId,
        action: 'PARTICIPANT_ADDED',
        to: {
          participantId: created.id,
          personId: created.personId,
          name: created.name,
          email: created.email,
          type: created.type,
          role: created.role
        }
      })

      await auditService.record({
        organizationId,
        actorId,
        action: 'PARTICIPANT_ADD',
        resource: 'Event',
        resourceId: eventId,
        metadata: { participantId: created.id },
        ip: meta.ip,
        userAgent: meta.userAgent
      })

      return created
    })

    return participant
  }

  async update(
    organizationId: string,
    eventId: string,
    participantId: string,
    actorId: string,
    data: { role?: string; status?: string; name?: string; email?: string },
    meta: { ip?: string; userAgent?: string }
  ): Promise<Participant> {
    await this.assertCanManage(organizationId, eventId, actorId)

    const participant = await participantRepository.findById(organizationId, participantId)
    if (!participant) throw new NotFoundError('PARTICIPANT_NOT_FOUND', 'Participante não encontrado.')

    const updated = await prisma.$transaction(async (tx) => {
      const result = await participantRepository.update(participantId, {
        ...(data.role !== undefined ? { role: data.role ?? null } : {}),
        ...(data.status ? { status: data.status as never } : {}),
        ...(data.name !== undefined ? { name: data.name ?? null } : {}),
        ...(data.email !== undefined ? { email: data.email ?? null } : {})
      })

      await eventHistoryService.record({
        tx,
        organizationId,
        eventId,
        actorId,
        action: 'PARTICIPANT_UPDATED',
        from: { participantId, status: participant.status, role: participant.role },
        to: { participantId, status: result.status, role: result.role }
      })

      await auditService.record({
        organizationId,
        actorId,
        action: 'PARTICIPANT_UPDATE',
        resource: 'Event',
        resourceId: eventId,
        metadata: { participantId },
        ip: meta.ip,
        userAgent: meta.userAgent
      })

      return result
    })

    return updated
  }

  async remove(
    organizationId: string,
    eventId: string,
    participantId: string,
    actorId: string,
    meta: { ip?: string; userAgent?: string }
  ): Promise<void> {
    await this.assertCanManage(organizationId, eventId, actorId)

    const participant = await participantRepository.findById(organizationId, participantId)
    if (!participant) throw new NotFoundError('PARTICIPANT_NOT_FOUND', 'Participante não encontrado.')

    await prisma.$transaction(async (tx) => {
      await participantRepository.delete(participantId)

      await eventHistoryService.record({
        tx,
        organizationId,
        eventId,
        actorId,
        action: 'PARTICIPANT_REMOVED',
        from: { participantId, name: participant.name, email: participant.email, personId: participant.personId }
      })

      await auditService.record({
        organizationId,
        actorId,
        action: 'PARTICIPANT_REMOVE',
        resource: 'Event',
        resourceId: eventId,
        metadata: { participantId },
        ip: meta.ip,
        userAgent: meta.userAgent
      })
    })
  }
}

export const participantService = new ParticipantService()