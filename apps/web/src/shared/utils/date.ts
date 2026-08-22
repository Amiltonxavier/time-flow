import { format, parseISO, isValid } from 'date-fns'
import { pt } from 'date-fns/locale'

export const APP_TZ = 'Europe/Lisbon'

export function parseUtc(value: string | null | undefined): Date | null {
  if (!value) return null
  const date = parseISO(value)
  return isValid(date) ? date : null
}

export function formatDate(value: string | Date | null | undefined, pattern = 'dd/MM/yyyy'): string {
  const date = typeof value === 'string' ? parseUtc(value) : value
  if (!date) return '—'
  return format(date, pattern, { locale: pt })
}

export function formatTime(value: string | Date | null | undefined, pattern = 'HH:mm'): string {
  const date = typeof value === 'string' ? parseUtc(value) : value
  if (!date) return '—'
  return format(date, pattern, { locale: pt })
}

export function formatDateTime(value: string | Date | null | undefined): string {
  const date = typeof value === 'string' ? parseUtc(value) : value
  if (!date) return '—'
  return format(date, 'dd/MM/yyyy HH:mm', { locale: pt })
}

export function formatLongDate(value: string | Date | null | undefined): string {
  const date = typeof value === 'string' ? parseUtc(value) : value
  if (!date) return '—'
  return format(date, 'EEEE, dd \'de\' MMMM', { locale: pt })
}

export function formatDateShort(value: string | Date | null | undefined): string {
  const date = typeof value === 'string' ? parseUtc(value) : value
  if (!date) return '—'
  return format(date, 'dd MMM', { locale: pt })
}

export function formatWeekday(value: string | Date | null | undefined): string {
  const date = typeof value === 'string' ? parseUtc(value) : value
  if (!date) return '—'
  return format(date, 'EEEE', { locale: pt })
}

export function toIso(date: Date): string {
  return date.toISOString()
}

export function toIsoLocal(date: Date): string {
  const offset = date.getTimezoneOffset()
  const shifted = new Date(date.getTime() - offset * 60_000)
  return shifted.toISOString().slice(0, 19)
}

export function today(): Date {
  return new Date()
}

export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes()
}

export function dayStart(date: Date): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

export function dayEnd(date: Date): Date {
  const d = new Date(date)
  d.setHours(23, 59, 59, 999)
  return d
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000)
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function addWeeks(date: Date, weeks: number): Date {
  return addDays(date, weeks * 7)
}

export function addMonths(date: Date, months: number): Date {
  const next = new Date(date)
  next.setMonth(next.getMonth() + months)
  return next
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
  )
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest > 0 ? `${hours}h ${rest}m` : `${hours}h`
}

export function daysBetween(from: Date, to: Date): Date[] {
  const days: Date[] = []
  const cursor = dayStart(from)
  while (cursor <= dayStart(to)) {
    days.push(new Date(cursor))
    cursor.setDate(cursor.getDate() + 1)
  }
  return days
}

export function weekDays(anchor: Date, weekStartsOn = 1): Date[] {
  const start = dayStart(anchor)
  const dow = (start.getDay() + 7 - weekStartsOn) % 7
  start.setDate(start.getDate() - dow)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return d
  })
}

export function monthGrid(anchor: Date): Date[] {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1)
  const gridStart = dayStart(first)
  const dow = (gridStart.getDay() + 6) % 7
  gridStart.setDate(gridStart.getDate() - dow)
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(gridStart)
    d.setDate(gridStart.getDate() + i)
    return d
  })
}