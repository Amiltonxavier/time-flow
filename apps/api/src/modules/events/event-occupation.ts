import { minutesToMs } from '../../shared/utils/date-time.js'

export interface EventMargins {
  preparationMargin: number
  delayMargin: number
  closingMargin: number
}

export interface OccupiedInterval {
  from: Date
  until: Date
  eventId?: string
  title?: string
  allowsOverlap?: boolean
}

/**
 * Ocupação efetiva de um evento na linha temporal.
 *
 * Fórmula adotada (decisão aprovada — documentada no README):
 *   occupiedFrom  = startAt − preparationMargin
 *   occupiedUntil = endAt + closingMargin
 *
 * delayMargin é uma tolerância operacional (ex.: permitir atraso durante a
 * execução) e NÃO bloqueia a agenda.
 *
 * Exemplo: 10:00 → 11:00 com margens 15/15/15 → ocupação 09:45 → 11:15.
 */
export function calculateOccupation(
  startAt: Date,
  endAt: Date,
  margins: EventMargins
): { from: Date; until: Date } {
  return {
    from: new Date(startAt.getTime() - minutesToMs(margins.preparationMargin)),
    until: new Date(endAt.getTime() + minutesToMs(margins.closingMargin))
  }
}

export function overlaps(a: { from: Date; until: Date }, b: { from: Date; until: Date }): boolean {
  return a.from < b.until && a.until > b.from
}

export function clipInterval(interval: { from: Date; until: Date }, from: Date, until: Date): { from: Date; until: Date } | null {
  const clippedFrom = interval.from < from ? from : interval.from
  const clippedUntil = interval.until > until ? until : interval.until
  if (clippedFrom >= clippedUntil) return null
  return { from: clippedFrom, until: clippedUntil }
}

export function mergeIntervals(intervals: Array<{ from: Date; until: Date }>): Array<{ from: Date; until: Date }> {
  if (intervals.length === 0) return []
  const sorted = [...intervals].sort((a, b) => a.from.getTime() - b.from.getTime())
  const merged: Array<{ from: Date; until: Date }> = [sorted[0]!]
  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i]!
    const last = merged[merged.length - 1]!
    if (current.from <= last.until) {
      if (current.until > last.until) last.until = current.until
    } else {
      merged.push(current)
    }
  }
  return merged
}

/** Complemento de [from, until] após subtrair os intervalos ocupados (já fundidos). */
export function freeIntervals(
  occupied: Array<{ from: Date; until: Date }>,
  from: Date,
  until: Date
): Array<{ from: Date; until: Date }> {
  const clipped = occupied
    .map((o) => clipInterval(o, from, until))
    .filter((o): o is { from: Date; until: Date } => o !== null)
  const merged = mergeIntervals(clipped)
  const free: Array<{ from: Date; until: Date }> = []
  let cursor = from
  for (const interval of merged) {
    if (interval.from > cursor) {
      free.push({ from: cursor, until: interval.from })
    }
    cursor = interval.until > cursor ? interval.until : cursor
  }
  if (cursor < until) {
    free.push({ from: cursor, until })
  }
  return free
}