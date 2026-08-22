import { z } from 'zod'
import type { AgendaView } from '../-types'
export type { AgendaView }

export const agendaSearchSchema = z.object({
  view: z.enum(['day', 'week', 'month', 'list', 'table']).catch('week').default('week'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida').optional(),
  calendars: z.string().optional(),
  type: z.string().optional(),
  status: z.string().optional(),
  locationId: z.string().optional()
})

export type AgendaSearch = z.infer<typeof agendaSearchSchema>

export function parseAgendaDate(value: string | undefined): Date {
  if (!value) return new Date()
  const [y, m, d] = value.split('-').map(Number)
  if (!y || !m || !d) return new Date()
  return new Date(y, m - 1, d, 12)
}

export function toAgendaDateParam(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function agendaCalendars(search: AgendaSearch): string[] {
  return search.calendars ? search.calendars.split(',') : []
}

export function agendaView(search: AgendaSearch): AgendaView {
  return search.view ?? 'week'
}