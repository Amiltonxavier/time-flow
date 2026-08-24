import ical, { ICalCalendarMethod, ICalEventStatus } from 'ical-generator'
import type { Event, Calendar, Participant, Location } from '@prisma/client'
import { prisma } from '../../config/database.js'
import { NotFoundError } from '../../shared/errors/app-error.js'

type EventWithRelations = Event & {
  calendar: Calendar & { person: { id: string; name: string; title: string | null } }
  location: Location | null
  participants: Participant[]
}

const STATUS_MAP: Record<string, ICalEventStatus | undefined> = {
  DRAFT: undefined,
  REQUESTED: ICalEventStatus.TENTATIVE,
  CONFIRMED: ICalEventStatus.CONFIRMED,
  IN_PROGRESS: ICalEventStatus.CONFIRMED,
  COMPLETED: ICalEventStatus.CONFIRMED,
  CANCELLED: ICalEventStatus.CANCELLED,
  NO_SHOW: undefined
}

function buildEvent(calendar: ReturnType<typeof ical>, event: EventWithRelations): void {
  calendar.createEvent({
    id: event.id,
    summary: event.title,
    description: event.description ?? undefined,
    location: event.location?.name ?? undefined,
    start: new Date(event.startAt),
    end: new Date(event.endAt),
    stamp: new Date(event.createdAt),
    status: STATUS_MAP[event.status],
    attendees: event.participants
      .filter((p) => p.email)
      .map((p) => ({
        name: p.name ?? undefined,
        email: p.email!,
        rsvp: true
      }))
  })
}

export class IcsService {
  async generateEventIcs(organizationId: string, eventId: string): Promise<string> {
    const event = await prisma.event.findFirst({
      where: { id: eventId, organizationId, deletedAt: null },
      include: {
        calendar: { include: { person: { select: { id: true, name: true, title: true } } } },
        location: true,
        participants: true
      }
    })

    if (!event) {
      throw new NotFoundError('EVENT_NOT_FOUND', 'Evento não encontrado.')
    }

    const calendar = ical({
      name: event.calendar.name,
      prodId: { company: 'TimeFlow', product: 'TimeFlow' },
      method: ICalCalendarMethod.PUBLISH,
      timezone: event.calendar.timezone
    })

    buildEvent(calendar, event)
    return calendar.toString()
  }

  async generateCalendarIcs(organizationId: string, calendarId: string): Promise<{ ics: string; calendarName: string }> {
    const cal = await prisma.calendar.findFirst({
      where: { id: calendarId, organizationId, deletedAt: null }
    })

    if (!cal) {
      throw new NotFoundError('CALENDAR_NOT_FOUND', 'Agenda não encontrada.')
    }

    const events = await prisma.event.findMany({
      where: { calendarId, organizationId, deletedAt: null },
      include: {
        calendar: { include: { person: { select: { id: true, name: true, title: true } } } },
        location: true,
        participants: true
      },
      orderBy: { startAt: 'asc' }
    })

    const icalCalendar = ical({
      name: cal.name,
      prodId: { company: 'TimeFlow', product: 'TimeFlow' },
      method: ICalCalendarMethod.PUBLISH,
      timezone: cal.timezone
    })

    for (const event of events) {
      buildEvent(icalCalendar, event)
    }

    return { ics: icalCalendar.toString(), calendarName: cal.name }
  }
}

export const icsService = new IcsService()
