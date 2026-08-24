import { describe, expect, it } from 'vitest'
import { parseIcsContent } from '../../src/modules/events/ics-parser.js'

const VALID_ICS = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Test//Test//EN
X-WR-CALNAME:Test Calendar
BEGIN:VEVENT
UID:test-event-1@example.com
SUMMARY:Reunião de trabalho
DESCRIPTION:Discussão do projeto
LOCATION:Sala de Reuniões
DTSTART:2026-08-20T10:00:00Z
DTEND:2026-08-20T11:00:00Z
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`

const MULTI_EVENT_ICS = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Test//Test//EN
BEGIN:VEVENT
UID:event-1@example.com
SUMMARY:Evento Um
DTSTART:2026-08-20T10:00:00Z
DTEND:2026-08-20T11:00:00Z
END:VEVENT
BEGIN:VEVENT
UID:event-2@example.com
SUMMARY:Evento Dois
DESCRIPTION:Segundo evento
DTSTART:2026-08-21T14:00:00Z
DTEND:2026-08-21T15:30:00Z
END:VEVENT
END:VCALENDAR`

const EVENT_WITH_ATTENDEES = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
UID:att-event@example.com
SUMMARY:Reunião com participantes
DTSTART:2026-08-20T09:00:00Z
DTEND:2026-08-20T10:00:00Z
ATTENDEE;CN=João Silva:mailto:joao@example.com
ATTENDEE;CN=Maria Santos:mailto:maria@example.com
END:VEVENT
END:VCALENDAR`

const EVENT_WITHOUT_END = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
UID:no-end@example.com
SUMMARY:Sem fim definido
DTSTART:2026-08-20T10:00:00Z
END:VEVENT
END:VCALENDAR`

describe('parseIcsContent', () => {
  it('parse um ICS válido com um evento', () => {
    const result = parseIcsContent(VALID_ICS)
    expect(result.events).toHaveLength(1)
    expect(result.events[0].summary).toBe('Reunião de trabalho')
    expect(result.events[0].description).toBe('Discussão do projeto')
    expect(result.events[0].location).toBe('Sala de Reuniões')
    expect(result.events[0].uid).toBe('test-event-1@example.com')
    expect(result.events[0].status).toBe('CONFIRMED')
  })

  it('extrai o nome do calendário de X-WR-CALNAME', () => {
    const result = parseIcsContent(VALID_ICS)
    expect(result.calendarName).toBe('Test Calendar')
  })

  it('parse múltiplos eventos', () => {
    const result = parseIcsContent(MULTI_EVENT_ICS)
    expect(result.events).toHaveLength(2)
    expect(result.events[0].summary).toBe('Evento Um')
    expect(result.events[1].summary).toBe('Evento Dois')
    expect(result.events[1].description).toBe('Segundo evento')
  })

  it('extrai participantes com email', () => {
    const result = parseIcsContent(EVENT_WITH_ATTENDEES)
    expect(result.events[0].attendees).toHaveLength(2)
    expect(result.events[0].attendees[0].email).toBe('joao@example.com')
    expect(result.events[0].attendees[0].name).toBe('João Silva')
    expect(result.events[0].attendees[1].email).toBe('maria@example.com')
  })

  it('define end como null quando não há DTEND e adiciona 1 hora', () => {
    const result = parseIcsContent(EVENT_WITHOUT_END)
    expect(result.events[0].end).toBeNull()
  })

  it('lança erro para conteúdo vazio', () => {
    expect(() => parseIcsContent('')).toThrow()
  })

  it('lança erro para ICS inválido', () => {
    expect(() => parseIcsContent('isto não é um ICS')).toThrow()
  })

  it('lança erro quando não há eventos VEVENT', () => {
    const noEvents = `BEGIN:VCALENDAR
VERSION:2.0
END:VCALENDAR`
    expect(() => parseIcsContent(noEvents)).toThrow()
  })

  it('preserva datas corretamente', () => {
    const result = parseIcsContent(VALID_ICS)
    expect(result.events[0].start).toBeInstanceOf(Date)
    expect(result.events[0].start.toISOString()).toBe('2026-08-20T10:00:00.000Z')
  })
})
