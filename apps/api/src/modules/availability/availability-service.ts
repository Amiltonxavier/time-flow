import type { Event } from '@prisma/client'
import { prisma } from '../../config/database.js'
import {
  calculateOccupation,
  freeIntervals,
  mergeIntervals,
  overlaps,
  type EventMargins
} from '../events/event-occupation.js'
import { isoDayOfWeek, minutesToMs } from '../../shared/utils/date-time.js'

export interface AvailabilityQuery {
  organizationId: string
  personId?: string
  calendarId?: string
  from: Date
  to: Date
}

export interface OccupiedSlot {
  from: Date
  until: Date
  eventId?: string
  title?: string
  type?: string
}

export interface FreeSlot {
  from: Date
  until: Date
}

export interface WorkingHoursDay {
  dayOfWeek: number
  startMinutes: number
  endMinutes: number
}

const ACTIVE_STATUSES = ['DRAFT', 'REQUESTED', 'CONFIRMED', 'IN_PROGRESS'] as const

export class AvailabilityService {
  private async resolveCalendars(organizationId: string, query: { personId?: string; calendarId?: string }): Promise<string[]> {
    if (query.calendarId) {
      const calendar = await prisma.calendar.findFirst({
        where: { id: query.calendarId, organizationId, deletedAt: null }
      })
      if (!calendar) return []
      return [calendar.id]
    }
    if (query.personId) {
      const calendars = await prisma.calendar.findMany({
        where: { organizationId, personId: query.personId, deletedAt: null }
      })
      return calendars.map((c) => c.id)
    }
    return []
  }

  /** Intervalos efetivamente ocupados por eventos ativos, fundidos. */
  async occupiedIntervals(query: AvailabilityQuery): Promise<OccupiedSlot[]> {
    const calendarIds = await this.resolveCalendars(query.organizationId, query)
    if (calendarIds.length === 0) return []

    const events = await prisma.event.findMany({
      where: {
        organizationId: query.organizationId,
        calendarId: { in: calendarIds },
        deletedAt: null,
        status: { in: [...ACTIVE_STATUSES] },
        endAt: { gte: query.from },
        startAt: { lte: query.to }
      },
      select: {
        id: true,
        title: true,
        type: true,
        startAt: true,
        endAt: true,
        preparationMargin: true,
        delayMargin: true,
        closingMargin: true,
        allowsOverlap: true,
        isPrivate: true
      }
    })

    const raw: Array<OccupiedSlot> = []
    for (const event of events) {
      if (event.allowsOverlap) continue
      const occupation = calculateOccupation(event.startAt, event.endAt, {
        preparationMargin: event.preparationMargin,
        delayMargin: event.delayMargin,
        closingMargin: event.closingMargin
      })
      raw.push({
        from: occupation.from,
        until: occupation.until,
        eventId: event.id,
        title: event.isPrivate ? 'Indisponível' : event.title,
        type: event.type
      })
    }

    return mergeIntervals(raw).map((interval) => ({
      from: interval.from,
      until: interval.until
    }))
  }

  private async loadWorkingHours(calendarIds: string[]): Promise<Map<string, WorkingHoursDay[]>> {
    const rows = await prisma.workingHours.findMany({
      where: { calendarId: { in: calendarIds }, isActive: true },
      orderBy: { dayOfWeek: 'asc' }
    })
    const map = new Map<string, WorkingHoursDay[]>()
    for (const row of rows) {
      const list = map.get(row.calendarId) ?? []
      list.push({ dayOfWeek: row.dayOfWeek, startMinutes: row.startMinutes, endMinutes: row.endMinutes })
      map.set(row.calendarId, list)
    }
    return map
  }

  /**
   * Janelas de trabalho (dias) dentro de [from, to] considerando o horário
   * de trabalho configurado por agenda. Sem configuração → 24h por dia.
   */
  private async workingWindows(query: AvailabilityQuery): Promise<Array<{ from: Date; until: Date }>> {
    const calendarIds = await this.resolveCalendars(query.organizationId, query)
    if (calendarIds.length === 0) return []
    const whMap = await this.loadWorkingHours(calendarIds)

    const windows: Array<{ from: Date; until: Date }> = []
    const start = new Date(query.from)
    const end = new Date(query.to)
    const cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()))

    while (cursor <= end) {
      const dayOfWeek = isoDayOfWeek(cursor)
      let dayWindows: Array<{ from: number; until: number }> = []
      for (const calendarId of calendarIds) {
        const wh = whMap.get(calendarId)
        if (!wh) {
          // Sem horário configurado → dia completo
          dayWindows = [{ from: 0, until: 1440 }]
          break
        }
        const day = wh.filter((w) => w.dayOfWeek === dayOfWeek)
        if (day.length > 0) {
          dayWindows.push(...day.map((d) => ({ from: d.startMinutes, until: d.endMinutes })))
        }
      }

      for (const dayWindow of dayWindows) {
        const windowFrom = new Date(cursor.getTime() + minutesToMs(dayWindow.from))
        const windowUntil = new Date(cursor.getTime() + minutesToMs(dayWindow.until))
        if (windowUntil <= start || windowFrom >= end) continue
        windows.push({
          from: windowFrom < start ? start : windowFrom,
          until: windowUntil > end ? end : windowUntil
        })
      }

      cursor.setUTCDate(cursor.getUTCDate() + 1)
    }

    return windows
  }

  async getAvailability(query: AvailabilityQuery): Promise<{
    occupied: OccupiedSlot[]
    free: FreeSlot[]
    nextEvent: Event | null
  }> {
    const [occupied, windows] = await Promise.all([
      this.occupiedIntervals(query),
      this.workingWindows(query)
    ])

    // Intervalos livres dentro das janelas de trabalho
    const free: FreeSlot[] = []
    for (const window of windows) {
      const windowFree = freeIntervals(occupied, window.from, window.until)
      free.push(...windowFree)
    }

    const nextEvent = await this.findNextEvent(query)

    return { occupied, free, nextEvent }
  }

  async findNextEvent(query: AvailabilityQuery): Promise<Event | null> {
    const calendarIds = await this.resolveCalendars(query.organizationId, query)
    if (calendarIds.length === 0) return null
    return prisma.event.findFirst({
      where: {
        organizationId: query.organizationId,
        calendarId: { in: calendarIds },
        deletedAt: null,
        status: { in: [...ACTIVE_STATUSES] },
        startAt: { gte: new Date() }
      },
      orderBy: { startAt: 'asc' }
    })
  }

  /**
   * Encontra horários disponíveis para um novo evento com duração e margens.
   */
  async findAvailableSlots(query: AvailabilityQuery & {
    durationMinutes: number
    preparationMargin?: number
    delayMargin?: number
    closingMargin?: number
    stepMinutes?: number
    allowOverlap?: boolean
  }): Promise<FreeSlot[]> {
    const durationMs = minutesToMs(query.durationMinutes)
    const margins: EventMargins = {
      preparationMargin: query.preparationMargin ?? 0,
      delayMargin: query.delayMargin ?? 0,
      closingMargin: query.closingMargin ?? 0
    }
    const stepMs = minutesToMs(query.stepMinutes ?? 15)
    const requiredMs =
      durationMs + minutesToMs(margins.preparationMargin) + minutesToMs(margins.closingMargin)

    const occupiedRaw = query.allowOverlap ? [] : await this.occupiedIntervals(query)
    const occupied = mergeIntervals(occupiedRaw)

    const windows = await this.workingWindows(query)

    const slots: FreeSlot[] = []
    for (const window of windows) {
      if (window.until.getTime() - window.from.getTime() < requiredMs) continue

      const candidates = this.candidateStarts(window, query.from, stepMs, requiredMs)
      for (const candidate of candidates) {
        const proposedOccupation = calculateOccupation(candidate, new Date(candidate.getTime() + durationMs), margins)
        const conflict = occupied.some((o) => overlaps(o, proposedOccupation))
        if (!conflict) {
          slots.push({
            from: candidate,
            until: new Date(candidate.getTime() + durationMs)
          })
        }
      }
    }

    // Deduplicar e ordenar
    const seen = new Set<string>()
    const unique: FreeSlot[] = []
    for (const slot of slots) {
      const key = slot.from.toISOString()
      if (!seen.has(key)) {
        seen.add(key)
        unique.push(slot)
      }
    }
    return unique.sort((a, b) => a.from.getTime() - b.from.getTime())
  }

  private candidateStarts(window: { from: Date; until: Date }, queryFrom: Date, stepMs: number, requiredMs: number): Date[] {
    const starts: Date[] = []
    const firstPossible = window.from < queryFrom ? queryFrom : window.from
    const lastPossible = new Date(window.until.getTime() - requiredMs)
    let cursor = firstPossible
    while (cursor <= lastPossible) {
      starts.push(new Date(cursor))
      cursor = new Date(cursor.getTime() + stepMs)
    }
    return starts
  }

  async checkConflict(query: {
    organizationId: string
    calendarId: string
    startAt: Date
    endAt: Date
    preparationMargin?: number
    delayMargin?: number
    closingMargin?: number
    ignoreEventId?: string
  }): Promise<Array<{ eventId: string; title: string; from: Date; until: Date }>> {
    const margins: EventMargins = {
      preparationMargin: query.preparationMargin ?? 0,
      delayMargin: query.delayMargin ?? 0,
      closingMargin: query.closingMargin ?? 0
    }
    const candidate = calculateOccupation(query.startAt, query.endAt, margins)

    const calendar = await prisma.calendar.findFirst({
      where: { id: query.calendarId, organizationId: query.organizationId, deletedAt: null }
    })
    if (!calendar) return []

    const personCalendars = await prisma.calendar.findMany({
      where: { personId: calendar.personId, deletedAt: null, organizationId: query.organizationId },
      select: { id: true }
    })

    const events = await prisma.event.findMany({
      where: {
        organizationId: query.organizationId,
        calendarId: { in: personCalendars.map((c) => c.id) },
        deletedAt: null,
        status: { in: [...ACTIVE_STATUSES] },
        endAt: { gte: candidate.from },
        startAt: { lte: candidate.until },
        ...(query.ignoreEventId ? { id: { not: query.ignoreEventId } } : {})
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

    const conflicts: Array<{ eventId: string; title: string; from: Date; until: Date }> = []
    for (const event of events) {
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
}

export const availabilityService = new AvailabilityService()