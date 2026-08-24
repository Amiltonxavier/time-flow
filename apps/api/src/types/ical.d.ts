declare module 'ical' {
  interface ParsedParams {
    CN?: string
    [key: string]: string | undefined
  }

  interface ParsedValue {
    params: ParsedParams
    val: string
  }

  interface ParsedComponent {
    type: string
    summary?: string
    description?: string
    location?: string
    start?: Date
    end?: Date
    uid?: string
    status?: string
    rrule?: string
    attendee?: ParsedValue | ParsedValue[]
    dtstamp?: Date
    [key: string]: unknown
  }

  interface ParsedCalendar {
    [key: string]: ParsedComponent
  }

  function parseICS(icsData: string): ParsedCalendar
}
