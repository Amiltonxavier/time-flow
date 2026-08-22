import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@/core/http/api-client', () => ({
  api: {
    get: vi.fn().mockResolvedValue({ data: {} }),
    post: vi.fn().mockResolvedValue({ data: {} }),
    patch: vi.fn().mockResolvedValue({ data: {} }),
    put: vi.fn().mockResolvedValue({ data: {} }),
    delete: vi.fn().mockResolvedValue({ data: {} })
  }
}))

import { api } from '@/core/http/api-client'
import { calendarService } from '@/routes/_app/calendarios/-services/calendar.service'
import { eventService } from '@/routes/_app/-events/services/event.service'
import { findAvailableSlots } from '@/routes/_app/pedidos/-services/scheduling.service'

const mockApi = vi.mocked(api, true)

beforeEach(() => {
  vi.clearAllMocks()
})

describe('gestão de agendas', () => {
  it('cria agenda associada a uma pessoa', async () => {
    await calendarService.createCalendar({ personId: 'p1', name: 'Agenda do João', type: 'PERSONAL' })
    expect(mockApi.post).toHaveBeenCalledWith('/calendars', { personId: 'p1', name: 'Agenda do João', type: 'PERSONAL' })
  })

  it('atualiza estado da agenda com PATCH', async () => {
    await calendarService.updateCalendar('c1', { status: 'INACTIVE' })
    expect(mockApi.patch).toHaveBeenCalledWith('/calendars/c1', { status: 'INACTIVE' })
  })

  it('elimina agenda', async () => {
    await calendarService.deleteCalendar('c1')
    expect(mockApi.delete).toHaveBeenCalledWith('/calendars/c1')
  })

  it('concede e revoga acessos', async () => {
    await calendarService.grantAccess('c1', { userId: 'u1', scope: 'write' })
    await calendarService.revokeAccess('c1', 'u1')
    expect(mockApi.post).toHaveBeenCalledWith('/calendars/c1/access', { userId: 'u1', scope: 'write' })
    expect(mockApi.delete).toHaveBeenCalledWith('/calendars/c1/access/u1')
  })

  it('define e lê horário laboral', async () => {
    const entries = [{ dayOfWeek: 1, startMinutes: 540, endMinutes: 1020 }]
    await calendarService.setWorkingHours('c1', entries)
    await calendarService.getWorkingHours('c1')
    expect(mockApi.put).toHaveBeenCalledWith('/calendars/c1/working-hours', { entries })
    expect(mockApi.get).toHaveBeenCalledWith('/calendars/c1/working-hours')
  })
})

describe('participantes de eventos', () => {
  it('lista participantes do evento', async () => {
    await eventService.addParticipant('e1', { type: 'GUEST', name: 'Maria' })
    expect(mockApi.post).toHaveBeenCalledWith('/events/e1/participants', { type: 'GUEST', name: 'Maria' })
  })

  it('atualiza estado do participante', async () => {
    await eventService.updateParticipant('e1', 'pa1', { status: 'ACCEPTED' })
    expect(mockApi.patch).toHaveBeenCalledWith('/events/e1/participants/pa1', { status: 'ACCEPTED' })
  })

  it('remove participante', async () => {
    await eventService.removeParticipant('e1', 'pa1')
    expect(mockApi.delete).toHaveBeenCalledWith('/events/e1/participants/pa1')
  })
})

describe('sugestão de horários', () => {
  it('pede slots com calendário, janela e duração', async () => {
    await findAvailableSlots({
      calendarId: 'c1',
      from: '2026-08-22T08:00:00.000Z',
      to: '2026-08-22T20:00:00.000Z',
      durationMinutes: 30,
      stepMinutes: 15
    })
    expect(mockApi.post).toHaveBeenCalledWith('/scheduling/available-slots', {
      calendarId: 'c1',
      from: '2026-08-22T08:00:00.000Z',
      to: '2026-08-22T20:00:00.000Z',
      durationMinutes: 30,
      stepMinutes: 15
    })
  })
})
