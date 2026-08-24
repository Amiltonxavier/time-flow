import type { EventType } from '@timeflow/types'
import { prisma } from '../../config/database.js'
import { eventRepository } from './event-repository.js'
import { parseIcsContent, type ParsedIcsEvent } from './ics-parser.js'
import { eventHistoryService } from '../event-history/event-history-service.js'
import { auditService } from '../audit-logs/audit-service.js'
import { calendarRepository } from '../calendars/calendar-repository.js'
import { NotFoundError, BadRequestError } from '../../shared/errors/app-error.js'

export interface ImportResult {
  imported: number
  skipped: number
  errors: Array<{ uid: string | null; summary: string; reason: string }>
}

export class IcsImportService {
  async importToCalendar(
    organizationId: string,
    calendarId: string,
    actorId: string,
    fileContent: string,
    options: { defaultType?: EventType; skipDuplicates?: boolean },
    meta: { ip?: string; userAgent?: string }
  ): Promise<ImportResult> {
    const calendar = await calendarRepository.findById(organizationId, calendarId)
    if (!calendar) {
      throw new NotFoundError('CALENDAR_NOT_FOUND', 'Agenda não encontrada.')
    }

    const parsed = parseIcsContent(fileContent)
    const defaultType = (options.defaultType ?? 'APPOINTMENT') as EventType
    const skipDuplicates = options.skipDuplicates ?? true

    const result: ImportResult = { imported: 0, skipped: 0, errors: [] }

    for (const parsedEvent of parsed.events) {
      try {
        const imported = await this.importSingleEvent(
          organizationId,
          calendarId,
          actorId,
          parsedEvent,
          defaultType,
          skipDuplicates,
          meta
        )
        if (imported) {
          result.imported++
        } else {
          result.skipped++
        }
      } catch (err) {
        result.errors.push({
          uid: parsedEvent.uid,
          summary: parsedEvent.summary,
          reason: err instanceof Error ? err.message : 'Erro desconhecido'
        })
      }
    }

    return result
  }

  private async importSingleEvent(
    organizationId: string,
    calendarId: string,
    actorId: string,
    parsed: ParsedIcsEvent,
    defaultType: EventType,
    skipDuplicates: boolean,
    meta: { ip?: string; userAgent?: string }
  ): Promise<boolean> {
    if (skipDuplicates && parsed.uid) {
      const existing = await prisma.event.findFirst({
        where: { organizationId, deletedAt: null, title: parsed.summary },
        select: { id: true }
      })
      if (existing) return false
    }

    if (!parsed.end) {
      parsed.end = new Date(parsed.start.getTime() + 60 * 60 * 1000)
    }

    if (parsed.end <= parsed.start) {
      throw new BadRequestError('ICS_INVALID_DATES', `Datas inválidas para "${parsed.summary}": fim antes do início.`)
    }

    return prisma.$transaction(async (tx) => {
      await eventRepository.lockCalendar(tx, calendarId)

      const event = await eventRepository.create(tx, {
        organizationId,
        calendarId,
        title: parsed.summary,
        description: parsed.description,
        type: defaultType,
        status: 'DRAFT',
        startAt: parsed.start,
        endAt: parsed.end!,
        preparationMargin: 0,
        delayMargin: 0,
        closingMargin: 0,
        priority: 'NORMAL',
        isPrivate: false,
        allowsOverlap: false,
        createdBy: actorId,
        version: 1
      })

      await eventHistoryService.record({
        tx,
        organizationId,
        eventId: event.id,
        actorId,
        action: 'EVENT_CREATED',
        to: { title: event.title, type: event.type, startAt: event.startAt, endAt: event.endAt, source: 'ics-import' }
      })

      await auditService.record({
        organizationId,
        actorId,
        action: 'EVENT_CREATE',
        resource: 'Event',
        resourceId: event.id,
        metadata: { type: event.type, source: 'ics-import' },
        ip: meta.ip,
        userAgent: meta.userAgent
      })

      return true
    })
  }
}

export const icsImportService = new IcsImportService()
