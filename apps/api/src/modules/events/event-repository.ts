import type { Event, Prisma } from '@prisma/client'
import { prisma } from '../../config/database.js'

export type Tx = Prisma.TransactionClient

export interface EventConflictCandidate {
  id: string
  title: string
  startAt: Date
  endAt: Date
  preparationMargin: number
  delayMargin: number
  closingMargin: number
  allowsOverlap: boolean
  isPrivate: boolean
  type: string
  status: string
  calendarId: string
}

export class EventRepository {
  async findById(organizationId: string, id: string, includeDeleted = false): Promise<Event | null> {
    return prisma.event.findFirst({
      where: { id, organizationId, ...(includeDeleted ? {} : { deletedAt: null }) },
      include: {
        location: true,
        participants: { include: { person: { select: { id: true, name: true, title: true } } } },
        calendar: { include: { person: { select: { id: true, name: true, title: true } } } }
      }
    })
  }

  async list(organizationId: string, filters: {
    calendarId?: string
    personId?: string
    from?: Date
    to?: Date
    type?: string
    status?: string
    locationId?: string
    skip: number
    take: number
  }): Promise<{ rows: Event[]; total: number }> {
    const where: Prisma.EventWhereInput = {
      organizationId,
      deletedAt: null,
      ...(filters.calendarId ? { calendarId: filters.calendarId } : {}),
      ...(filters.personId ? { calendar: { personId: filters.personId } } : {}),
      ...(filters.locationId ? { locationId: filters.locationId } : {}),
      ...(filters.type ? { type: filters.type as Prisma.EventWhereInput['type'] } : {}),
      ...(filters.status ? { status: filters.status as Prisma.EventWhereInput['status'] } : {}),
      ...(filters.from || filters.to
        ? {
            AND: [
              ...(filters.from ? [{ endAt: { gte: filters.from } }] : []),
              ...(filters.to ? [{ startAt: { lte: filters.to } }] : [])
            ]
          }
        : {})
    }
    const [rows, total] = await Promise.all([
      prisma.event.findMany({
        where,
        include: {
          calendar: { include: { person: { select: { id: true, name: true, title: true } } } },
          location: true,
          participants: { select: { id: true, name: true, email: true, type: true, status: true } }
        },
        orderBy: { startAt: 'asc' },
        skip: filters.skip,
        take: filters.take
      }),
      prisma.event.count({ where })
    ])
    return { rows, total }
  }

  async findNext(organizationId: string, calendarId: string, now: Date): Promise<Event | null> {
    return prisma.event.findFirst({
      where: {
        organizationId,
        calendarId,
        deletedAt: null,
        startAt: { gte: now },
        status: { in: ['DRAFT', 'REQUESTED', 'CONFIRMED', 'IN_PROGRESS'] }
      },
      include: {
        calendar: { include: { person: { select: { id: true, name: true, title: true } } } },
        location: true
      },
      orderBy: { startAt: 'asc' }
    })
  }

  /**
   * Eventos ativos (não cancelados/concluídos) que sobrepõem o período,
   * nas agendas da pessoa do calendarId.
   */
  async findOverlappingForCalendar(
    tx: Tx | typeof prisma,
    calendarId: string,
    from: Date,
    until: Date,
    ignoreEventId?: string
  ): Promise<EventConflictCandidate[]> {
    const calendar = await tx.calendar.findUnique({
      where: { id: calendarId },
      select: { personId: true, organizationId: true }
    })
    if (!calendar) return []

    const personCalendars = await tx.calendar.findMany({
      where: { personId: calendar.personId, deletedAt: null, organizationId: calendar.organizationId },
      select: { id: true }
    })

    return tx.event.findMany({
      where: {
        organizationId: calendar.organizationId,
        calendarId: { in: personCalendars.map((c) => c.id) },
        deletedAt: null,
        status: { in: ['DRAFT', 'REQUESTED', 'CONFIRMED', 'IN_PROGRESS'] },
        endAt: { gte: from },
        startAt: { lte: until },
        ...(ignoreEventId ? { id: { not: ignoreEventId } } : {})
      },
      select: {
        id: true,
        title: true,
        startAt: true,
        endAt: true,
        preparationMargin: true,
        delayMargin: true,
        closingMargin: true,
        allowsOverlap: true,
        isPrivate: true,
        type: true,
        status: true,
        calendarId: true
      }
    })
  }

  async create(tx: Tx, data: Prisma.EventUncheckedCreateInput): Promise<Event> {
    return tx.event.create({ data })
  }

  async update(tx: Tx, id: string, data: Prisma.EventUncheckedUpdateInput, expectedVersion: number): Promise<Event | null> {
    const updated = await tx.event.updateMany({
      where: { id, version: expectedVersion },
      data: { ...data, version: { increment: 1 } }
    })
    if (updated.count === 0) return null
    return tx.event.findUnique({ where: { id } })
  }

  async softDelete(tx: Tx, id: string): Promise<void> {
    await tx.event.updateMany({ where: { id }, data: { deletedAt: new Date() } })
  }

  async lockCalendar(tx: Tx, calendarId: string): Promise<void> {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`calendar:${calendarId}`})::bigint)`
  }
}

export const eventRepository = new EventRepository()