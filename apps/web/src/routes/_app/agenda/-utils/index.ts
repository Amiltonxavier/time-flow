import type { CalendarEvent } from '@/shared/types/api-types'
import { dayEnd, dayStart, monthGrid, weekDays } from '@/shared/utils/date'

// ─── Range helpers ────────────────────────────────────────────────────

export function rangeFor(view: string, anchor: Date): { from: Date; to: Date } {
  if (view === 'day') return { from: dayStart(anchor), to: dayEnd(anchor) }
  if (view === 'week') {
    const days = weekDays(anchor)
    return { from: dayStart(days[0]!), to: dayEnd(days[6]!) }
  }
  if (view === 'month') {
    const grid = monthGrid(anchor)
    return { from: dayStart(grid[0]!), to: dayEnd(grid[grid.length - 1]!) }
  }
  const days = weekDays(anchor)
  return { from: dayStart(days[0]!), to: dayEnd(days[6]!) }
}

// ─── Layout / rendering helpers ───────────────────────────────────────

export interface EventLayoutItem extends CalendarEvent {
  column: number
  columnCount: number
}

const DAY_START_HOUR = 0
const DAY_END_HOUR = 24
export const HOUR_PX = 60
export const DAY_MINUTES = (DAY_END_HOUR - DAY_START_HOUR) * 60

export function minutesToY(minutes: number): number {
  return minutes * (HOUR_PX / 60)
}

export function yToMinutes(y: number, containerHeight: number): number {
  const ratio = y / containerHeight
  return DAY_START_HOUR * 60 + ratio * DAY_MINUTES
}

export function hourLines(): number[] {
  return Array.from({ length: DAY_END_HOUR - DAY_START_HOUR + 1 }, (_, i) => DAY_START_HOUR + i)
}

export function eventOccupationMinutes(event: CalendarEvent): {
  occupiedFromMin: number
  occupiedUntilMin: number
} {
  const start = new Date(event.startAt)
  const end = new Date(event.endAt)
  const occupiedFrom = new Date(start.getTime() - event.preparationMargin * 60_000)
  const occupiedUntil = new Date(end.getTime() + event.closingMargin * 60_000)
  return {
    occupiedFromMin: occupiedFrom.getHours() * 60 + occupiedFrom.getMinutes(),
    occupiedUntilMin: occupiedUntil.getHours() * 60 + occupiedUntil.getMinutes()
  }
}

export function eventsOverlap(a: CalendarEvent, b: CalendarEvent): boolean {
  const aOcc = eventOccupationMinutes(a)
  const bOcc = eventOccupationMinutes(b)
  return aOcc.occupiedFromMin < bOcc.occupiedUntilMin && bOcc.occupiedFromMin < aOcc.occupiedUntilMin
}

export function isBlockingType(type: string): boolean {
  return type === 'BLOCK' || type === 'RESERVED_TIME'
}

/** Distribui eventos em colunas para evitar sobreposição visual (dia/semana). */
export function computeDayLayout(events: CalendarEvent[]): EventLayoutItem[] {
  const sorted = [...events].sort(
    (a, b) =>
      eventOccupationMinutes(a).occupiedFromMin - eventOccupationMinutes(b).occupiedFromMin ||
      new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
  )
  const columns: CalendarEvent[][] = []
  const result: EventLayoutItem[] = []

  for (const event of sorted) {
    let placed = false
    for (let i = 0; i < columns.length; i++) {
      const column = columns[i]!
      const last = column[column.length - 1]!
      if (!eventsOverlap(last, event)) {
        column.push(event)
        result.push({ ...event, column: i, columnCount: columns.length })
        placed = true
        break
      }
    }
    if (!placed) {
      columns.push([event])
      result.push({ ...event, column: columns.length - 1, columnCount: columns.length })
    }
  }

  for (const item of result) {
    item.columnCount = Math.max(item.columnCount, columns.length)
  }
  return result
}
