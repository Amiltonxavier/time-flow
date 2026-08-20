export function toISO(date: Date | null | undefined): string | null {
  return date ? date.toISOString() : null
}

export function minutesToMs(minutes: number): number {
  return minutes * 60_000
}

/** Dia da semana ISO: 1 = Segunda-feira ... 7 = Domingo */
export function isoDayOfWeek(date: Date): number {
  const day = date.getUTCDay()
  return day === 0 ? 7 : day
}

export function startOfDayUTC(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
}

export function addDaysUTC(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86_400_000)
}

export function clampDate(date: Date, from: Date, to: Date): Date {
  if (date < from) return from
  if (date > to) return to
  return date
}