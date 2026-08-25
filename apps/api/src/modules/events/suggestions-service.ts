import type { EventType } from '@timeflow/types'
import { prisma } from '../../config/database.js'
import { availabilityService } from '../availability/availability-service.js'
import { isoDayOfWeek } from '../../shared/utils/date-time.js'

export interface SuggestionQuery {
  organizationId: string
  calendarId?: string
  personId?: string
  eventType: EventType
  durationMinutes: number
  from: Date
  to: Date
  preparationMargin?: number
  closingMargin?: number
}

export interface TimeSlotSuggestion {
  date: string
  dayOfWeek: string
  startTime: string
  endTime: string
  score: number
  reason: string
}

const DAY_NAMES: Record<number, string> = {
  1: 'Segunda-feira',
  2: 'Terça-feira',
  3: 'Quarta-feira',
  4: 'Quinta-feira',
  5: 'Sexta-feira',
  6: 'Sábado',
  7: 'Domingo'
}

function formatTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

function formatDate(date: Date): string {
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, '0')
  const d = String(date.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function minutesOfDay(date: Date): number {
  return date.getUTCHours() * 60 + date.getUTCMinutes()
}

export interface ScoreInput {
  slot: { from: Date; until: Date }
  eventType: EventType
  requestedFrom: Date
  patternCounts: Map<string, number>
  maxPatternCount: number
  occupiedSlots: Array<{ from: Date; until: Date }>
}

export function scoreSlot(input: ScoreInput): { score: number; reason: string } {
  const { slot, eventType, requestedFrom, patternCounts, maxPatternCount, occupiedSlots } = input
  const dow = isoDayOfWeek(slot.from)
  const hour = slot.from.getUTCHours()
  const startMinutes = minutesOfDay(slot.from)
  const reasons: string[] = []
  let score = 0

  // 1. Historical pattern score (0-40)
  const patternKey = `${dow}:${hour}`
  const patternCount = patternCounts.get(patternKey) ?? 0
  const patternScore = maxPatternCount > 0 ? (patternCount / maxPatternCount) * 40 : 0
  score += patternScore
  if (patternScore > 20) {
    reasons.push('Horário frequentemente utilizado para este tipo de evento')
  }

  // 2. Proximity to requested start (0-20)
  const daysDiff = Math.abs(slot.from.getTime() - requestedFrom.getTime()) / (1000 * 60 * 60 * 24)
  const proximityScore = Math.max(0, 20 - daysDiff * 2)
  score += proximityScore
  if (proximityScore >= 16) {
    reasons.push('Próximo da data solicitada')
  }

  // 3. Distance from other events (0-15) — prefer some buffer
  let gapScore = 10 // default when no occupied slots nearby
  if (occupiedSlots.length > 0) {
    let minGap = Infinity
    for (const occupied of occupiedSlots) {
      const gapBefore = slot.from.getTime() - occupied.until.getTime()
      const gapAfter = occupied.from.getTime() - slot.until.getTime()
      if (gapBefore > 0) minGap = Math.min(minGap, gapBefore)
      if (gapAfter > 0) minGap = Math.min(minGap, gapAfter)
    }
    const gapMinutes = minGap / 60000
    gapScore = gapMinutes >= 60 ? 15 : gapMinutes >= 30 ? 10 : gapMinutes >= 15 ? 5 : 0
  }
  score += gapScore
  if (gapScore >= 10 && occupiedSlots.length > 0) {
    reasons.push('Bom intervalo em relação aos eventos adjacentes')
  }

  // 4. Business hours preference (0-15)
  if (startMinutes >= 540 && startMinutes <= 720) {
    score += 15
    reasons.push('Horário de manhã')
  } else if (startMinutes >= 480 && startMinutes < 540) {
    score += 10
    reasons.push('Início do horário laboral')
  } else if (startMinutes > 720 && startMinutes <= 1020) {
    score += 10
    reasons.push('Horário de tarde')
  } else {
    score += 3
  }

  // 5. Type affinity (0-10)
  const hourBlock = Math.floor(startMinutes / 120)
  const typePreferences: Record<string, number[]> = {
    MEETING: [0, 0, 1, 0],
    CALL: [0, 0, 1, 0],
    TRAINING: [0, 0, 1, 0],
    CONFERENCE: [0, 0, 1, 0],
    INTERVIEW: [0, 0, 1, 0],
    LUNCH: [0, 1, 0, 0],
    VISIT: [1, 0, 1, 0],
    TRAVEL: [1, 0, 0, 0],
    PERSONAL: [1, 0, 1, 0]
  }
  const typePref = typePreferences[eventType]
  const typeScore = typePref ? (typePref[hourBlock] ?? 0) * 10 : 5
  score += typeScore
  if (typeScore >= 8) {
    reasons.push('Horário típico para este tipo de evento')
  }

  const finalScore = Math.round(Math.min(100, score))
  const reason: string = reasons.length > 0 ? reasons[0]! : 'Horário disponível'
  return { score: finalScore, reason }
}

export class SuggestionsService {
  private async analyzeHistory(
    organizationId: string,
    calendarIds: string[],
    eventType: EventType
  ): Promise<Map<string, number>> {
    const ninetyDaysAgo = new Date()
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)
    const oneYearAgo = new Date()
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)

    const events = await prisma.event.findMany({
      where: {
        organizationId,
        calendarId: { in: calendarIds },
        type: eventType,
        deletedAt: null,
        status: { in: ['CONFIRMED', 'COMPLETED', 'IN_PROGRESS'] },
        startAt: { gte: oneYearAgo }
      },
      select: { startAt: true, type: true },
      orderBy: { startAt: 'desc' }
    })

    const patternCounts = new Map<string, number>()

    for (const event of events) {
      const dow = isoDayOfWeek(event.startAt)
      const hour = event.startAt.getUTCHours()
      const key = `${dow}:${hour}`
      const isRecent = event.startAt >= ninetyDaysAgo
      const weight = isRecent ? 2 : 1
      patternCounts.set(key, (patternCounts.get(key) ?? 0) + weight)
    }

    return patternCounts
  }

  async getSuggestions(query: SuggestionQuery): Promise<TimeSlotSuggestion[]> {
    const calendarIds = await this.resolveCalendarIds(query)
    if (calendarIds.length === 0) return []

    const freeSlots = await availabilityService.findAvailableSlots({
      organizationId: query.organizationId,
      calendarId: calendarIds.length === 1 ? calendarIds[0] : undefined,
      personId: calendarIds.length > 1 ? query.personId : undefined,
      from: query.from,
      to: query.to,
      durationMinutes: query.durationMinutes,
      preparationMargin: query.preparationMargin,
      closingMargin: query.closingMargin,
      stepMinutes: 15,
      allowOverlap: false
    })

    if (freeSlots.length === 0) return []

    const patternCounts = await this.analyzeHistory(query.organizationId, calendarIds, query.eventType)
    const maxPatternCount = Math.max(...Array.from(patternCounts.values()), 1)

    const occupied = await availabilityService.occupiedIntervals({
      organizationId: query.organizationId,
      calendarId: calendarIds.length === 1 ? calendarIds[0] : undefined,
      personId: calendarIds.length > 1 ? query.personId : undefined,
      from: query.from,
      to: query.to
    })

    const scored = freeSlots.map((slot) => {
      const { score, reason } = scoreSlot({
        slot,
        eventType: query.eventType,
        requestedFrom: query.from,
        patternCounts,
        maxPatternCount,
        occupiedSlots: occupied
      })
      return { slot, score, reason }
    })

    scored.sort((a, b) => b.score - a.score)

    return scored.slice(0, 10).map(({ slot, score, reason }) => {
      const dow = isoDayOfWeek(slot.from)
      return {
        date: formatDate(slot.from),
        dayOfWeek: DAY_NAMES[dow] ?? 'Desconhecido',
        startTime: formatTime(slot.from),
        endTime: formatTime(slot.until),
        score,
        reason
      }
    })
  }

  private async resolveCalendarIds(query: SuggestionQuery): Promise<string[]> {
    if (query.calendarId) {
      const cal = await prisma.calendar.findFirst({
        where: { id: query.calendarId, organizationId: query.organizationId, deletedAt: null }
      })
      return cal ? [cal.id] : []
    }
    if (query.personId) {
      const cals = await prisma.calendar.findMany({
        where: { organizationId: query.organizationId, personId: query.personId, deletedAt: null },
        select: { id: true }
      })
      return cals.map((c) => c.id)
    }
    return []
  }
}

export const suggestionsService = new SuggestionsService()
