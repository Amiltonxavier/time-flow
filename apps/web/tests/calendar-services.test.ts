import { describe, it, expect } from 'vitest'
import { isBlockingType, minutesToY, yToMinutes, eventOccupationMinutes, computeDayLayout, HOUR_PX } from '@/routes/_app/agenda/-utils'
import type { CalendarEvent } from '@/shared/types/api-types'

const base: CalendarEvent = {
  id: '1',
  organizationId: 'org',
  calendarId: 'cal',
  locationId: null,
  title: 'Evento',
  description: null,
  type: 'MEETING',
  status: 'CONFIRMED',
  startAt: '2026-08-20T10:00:00.000Z',
  endAt: '2026-08-20T11:00:00.000Z',
  estimatedDuration: null,
  preparationMargin: 15,
  delayMargin: 10,
  closingMargin: 15,
  priority: 'NORMAL',
  isPrivate: false,
  allowsOverlap: false,
  cancellationReason: null,
  postponeReason: null,
  rescheduleReason: null,
  cancelledAt: null,
  cancelledBy: null,
  completedAt: null,
  completedBy: null,
  version: 1,
  createdBy: 'u',
  createdAt: '2026-08-20T09:00:00.000Z',
  updatedAt: '2026-08-20T09:00:00.000Z',
  deletedAt: null
}

describe('calendar services', () => {
  it('identifica eventos de bloqueio', () => {
    expect(isBlockingType('BLOCK')).toBe(true)
    expect(isBlockingType('RESERVED_TIME')).toBe(true)
    expect(isBlockingType('MEETING')).toBe(false)
  })

  it('converte minutos do dia em pixels Y e vice-versa', () => {
    expect(minutesToY(60)).toBe(HOUR_PX)
    expect(yToMinutes(HOUR_PX, 24 * HOUR_PX)).toBe(60)
  })

  it('calcula a ocupação com margens em hora local', () => {
    const occupation = eventOccupationMinutes(base)
    expect(occupation.occupiedFromMin).toBe(10 * 60 + 45)
    expect(occupation.occupiedUntilMin).toBe(12 * 60 + 15)
  })

  it('calcula o layout de colunas para eventos sobrepostos', () => {
    const a = { ...base, id: 'a', startAt: '2026-08-20T10:00:00.000Z', endAt: '2026-08-20T11:00:00.000Z' }
    const b = { ...base, id: 'b', startAt: '2026-08-20T10:30:00.000Z', endAt: '2026-08-20T12:00:00.000Z' }
    const layout = computeDayLayout([a, b])
    const aSlot = layout.find((e: CalendarEvent) => e.id === 'a')
    const bSlot = layout.find((e: CalendarEvent) => e.id === 'b')
    expect(aSlot).toBeDefined()
    expect(bSlot).toBeDefined()
    expect(aSlot!.columnCount).toBe(2)
    expect(aSlot!.column).not.toBe(bSlot!.column)
  })

  it('eventos sem sobreposição ficam na mesma coluna', () => {
    const a = { ...base, id: 'a', startAt: '2026-08-20T10:00:00.000Z', endAt: '2026-08-20T11:00:00.000Z' }
    const b = { ...base, id: 'b', startAt: '2026-08-20T12:00:00.000Z', endAt: '2026-08-20T13:00:00.000Z' }
    const layout = computeDayLayout([a, b])
    expect(layout[0]!.column).toBe(0)
    expect(layout[1]!.column).toBe(0)
    expect(layout[1]!.columnCount).toBe(1)
  })
})
