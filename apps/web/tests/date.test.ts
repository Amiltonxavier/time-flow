import { describe, it, expect } from 'vitest'
import { dayStart, dayEnd, toIso, formatDate, formatTime, weekDays, monthGrid, addDays, addMonths, addWeeks, isSameDay, minutesOfDay, formatDuration } from '@/shared/utils/date'

describe('date helpers (pt-PT)', () => {
  it('formata datas e horas em PT', () => {
    expect(formatDate(new Date(2026, 7, 20))).toBe('20/08/2026')
    expect(formatTime(new Date(2026, 7, 20, 14, 5))).toBe('14:05')
  })

  it('calcula início e fim do dia (meia-noite local em UTC)', () => {
    const d = new Date('2026-08-20T12:00:00.000Z')
    expect(toIso(dayStart(d))).toBe('2026-08-19T23:00:00.000Z')
    expect(toIso(dayEnd(d))).toBe('2026-08-20T22:59:59.999Z')
  })

  it('gera os 7 dias da semana a partir de segunda-feira', () => {
    const days = weekDays(new Date(2026, 7, 20))
    expect(days).toHaveLength(7)
    expect(days[0]!.getDay()).toBe(1)
  })

  it('gera uma grelha de mês que começa à segunda-feira', () => {
    const grid = monthGrid(new Date(2026, 7, 20))
    expect(grid.length).toBeGreaterThanOrEqual(28)
    expect(grid[0]!.getDay()).toBe(1)
  })

  it('navega por dias/semanas/meses', () => {
    const base = new Date(2026, 7, 20)
    expect(addDays(base, 1).getDate()).toBe(21)
    expect(addWeeks(base, 1).getDate()).toBe(27)
    expect(addMonths(base, 1).getMonth()).toBe(8)
  })

  it('converte minutos do dia', () => {
    expect(minutesOfDay(new Date(2026, 7, 20, 1, 30))).toBe(90)
  })

  it('formata durações', () => {
    expect(formatDuration(90)).toBe('1h 30m')
    expect(formatDuration(45)).toBe('45 min')
  })

  it('isSameDay', () => {
    expect(isSameDay(new Date('2026-08-20T10:00:00.000Z'), new Date('2026-08-20T20:00:00.000Z'))).toBe(true)
    expect(isSameDay(new Date('2026-08-20T10:00:00.000Z'), new Date('2026-08-21T10:00:00.000Z'))).toBe(false)
  })
})