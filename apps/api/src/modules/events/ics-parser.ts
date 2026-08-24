import ical from 'ical'
import { BadRequestError } from '../../shared/errors/app-error.js'

export interface ParsedIcsEvent {
  uid: string | null
  summary: string
  description: string | null
  location: string | null
  start: Date
  end: Date | null
  attendees: Array<{ name?: string; email: string }>
  recurrenceRule: string | null
  status: string | null
}

export interface ParseIcsResult {
  events: ParsedIcsEvent[]
  calendarName: string | null
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractAttendeeEmail(raw: any): string | null {
  if (typeof raw === 'string') {
    const match = raw.match(/mailto:(.+)/i)
    return match ? match[1]! : null
  }
  if (raw && typeof raw === 'object' && 'val' in raw) {
    const val: string = raw.val
    const match = val.match(/mailto:(.+)/i)
    return match ? match[1]! : null
  }
  return null
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractAttendeeName(raw: any): string | undefined {
  if (raw && typeof raw === 'object') {
    if (raw.params && typeof raw.params === 'object') {
      if (typeof raw.params.CN === 'string') return raw.params.CN
    }
  }
  return undefined
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeEvent(raw: any): ParsedIcsEvent | null {
  if (raw.type !== 'VEVENT') return null
  if (!raw.start) return null

  const start = raw.start instanceof Date ? raw.start : new Date(String(raw.start))
  if (isNaN(start.getTime())) return null

  let end: Date | null = null
  if (raw.end) {
    const parsed = raw.end instanceof Date ? raw.end : new Date(String(raw.end))
    if (!isNaN(parsed.getTime())) end = parsed
  }

  const attendees: Array<{ name?: string; email: string }> = []
  if (raw.attendee) {
    const list = Array.isArray(raw.attendee) ? raw.attendee : [raw.attendee]
    for (const att of list) {
      const email = extractAttendeeEmail(att)
      if (email) {
        attendees.push({ name: extractAttendeeName(att), email })
      }
    }
  }

  const uid: string | null = typeof raw.uid === 'string' ? raw.uid : null
  const summary: string = typeof raw.summary === 'string' ? raw.summary : 'Evento importado'
  const description: string | null = typeof raw.description === 'string' ? raw.description : null
  const location: string | null = typeof raw.location === 'string' ? raw.location : null
  const status: string | null = typeof raw.status === 'string' ? raw.status : null
  const recurrenceRule: string | null = typeof raw.rrule === 'string' ? raw.rrule : null

  return { uid, summary, description, location, start, end, attendees, recurrenceRule, status }
}

export function parseIcsContent(content: string): ParseIcsResult {
  if (!content || content.trim().length === 0) {
    throw new BadRequestError('ICS_INVALID_FILE', 'O ficheiro ICS está vazio.')
  }

  let parsed: Record<string, unknown>
  try {
    parsed = ical.parseICS(content) as Record<string, unknown>
  } catch {
    throw new BadRequestError('ICS_PARSE_ERROR', 'Não foi possível processar o ficheiro ICS. Formato inválido.')
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new BadRequestError('ICS_NO_EVENTS', 'O ficheiro ICS não contém eventos válidos.')
  }

  let calendarName: string | null = null
  const calNameMatch = content.match(/X-WR-CALNAME:(.+)/i)
  if (calNameMatch?.[1]) {
    calendarName = calNameMatch[1].trim()
  }

  const events: ParsedIcsEvent[] = []
  for (const key of Object.keys(parsed)) {
    const item = parsed[key]
    if (item && typeof item === 'object' && 'type' in (item as Record<string, unknown>)) {
      const event = normalizeEvent(item)
      if (event) events.push(event)
    }
  }

  if (events.length === 0) {
    throw new BadRequestError('ICS_NO_EVENTS', 'O ficheiro ICS não contém eventos.')
  }

  return { events, calendarName }
}
