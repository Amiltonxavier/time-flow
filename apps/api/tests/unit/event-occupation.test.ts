import { describe, expect, it } from 'vitest'
import {
  calculateOccupation,
  clipInterval,
  freeIntervals,
  mergeIntervals,
  overlaps
} from '../../src/modules/events/event-occupation.js'

const iso = (s: string) => new Date(s)

describe('calculateOccupation', () => {
  it('considera margem de preparação antes e maior margem pós-evento depois', () => {
    const start = iso('2026-08-20T10:00:00Z')
    const end = iso('2026-08-20T11:00:00Z')
    const occupation = calculateOccupation(start, end, {
      preparationMargin: 15,
      delayMargin: 15,
      closingMargin: 15
    })
    expect(occupation.from.toISOString()).toBe('2026-08-20T09:45:00.000Z')
    expect(occupation.until.toISOString()).toBe('2026-08-20T11:15:00.000Z')
  })

  it('usa apenas closingMargin após o evento (delayMargin não bloqueia)', () => {
    const start = iso('2026-08-20T10:00:00Z')
    const end = iso('2026-08-20T11:00:00Z')
    const occupation = calculateOccupation(start, end, {
      preparationMargin: 0,
      delayMargin: 30,
      closingMargin: 10
    })
    expect(occupation.until.toISOString()).toBe('2026-08-20T11:10:00.000Z')
  })

  it('sem margens, a ocupação é o intervalo nominal', () => {
    const start = iso('2026-08-20T10:00:00Z')
    const end = iso('2026-08-20T11:00:00Z')
    const occupation = calculateOccupation(start, end, {
      preparationMargin: 0,
      delayMargin: 0,
      closingMargin: 0
    })
    expect(occupation.from).toEqual(start)
    expect(occupation.until).toEqual(end)
  })
})

describe('overlaps', () => {
  it('deteta sobreposição parcial', () => {
    expect(
      overlaps(
        { from: iso('2026-08-20T10:00:00Z'), until: iso('2026-08-20T11:30:00Z') },
        { from: iso('2026-08-20T11:00:00Z'), until: iso('2026-08-20T12:00:00Z') }
      )
    ).toBe(true)
  })

  it('não considera conflito quando os intervalos são contíguos', () => {
    expect(
      overlaps(
        { from: iso('2026-08-20T10:00:00Z'), until: iso('2026-08-20T11:00:00Z') },
        { from: iso('2026-08-20T11:00:00Z'), until: iso('2026-08-20T12:00:00Z') }
      )
    ).toBe(false)
  })

  it('deteta contenção total', () => {
    expect(
      overlaps(
        { from: iso('2026-08-20T09:00:00Z'), until: iso('2026-08-20T12:00:00Z') },
        { from: iso('2026-08-20T10:00:00Z'), until: iso('2026-08-20T11:00:00Z') }
      )
    ).toBe(true)
  })
})

describe('mergeIntervals', () => {
  it('funde intervalos sobrepostos e contíguos', () => {
    const merged = mergeIntervals([
      { from: iso('2026-08-20T09:00:00Z'), until: iso('2026-08-20T10:00:00Z') },
      { from: iso('2026-08-20T09:30:00Z'), until: iso('2026-08-20T11:00:00Z') },
      { from: iso('2026-08-20T11:00:00Z'), until: iso('2026-08-20T12:00:00Z') },
      { from: iso('2026-08-20T14:00:00Z'), until: iso('2026-08-20T15:00:00Z') }
    ])
    expect(merged).toEqual([
      { from: iso('2026-08-20T09:00:00Z'), until: iso('2026-08-20T12:00:00Z') },
      { from: iso('2026-08-20T14:00:00Z'), until: iso('2026-08-20T15:00:00Z') }
    ])
  })
})

describe('freeIntervals', () => {
  it('devolve o complemento dentro do período', () => {
    const free = freeIntervals(
      [{ from: iso('2026-08-20T10:00:00Z'), until: iso('2026-08-20T11:00:00Z') }],
      iso('2026-08-20T09:00:00Z'),
      iso('2026-08-20T12:00:00Z')
    )
    expect(free).toEqual([
      { from: iso('2026-08-20T09:00:00Z'), until: iso('2026-08-20T10:00:00Z') },
      { from: iso('2026-08-20T11:00:00Z'), until: iso('2026-08-20T12:00:00Z') }
    ])
  })

  it('sem ocupação, todo o período é livre', () => {
    const free = freeIntervals([], iso('2026-08-20T09:00:00Z'), iso('2026-08-20T12:00:00Z'))
    expect(free).toEqual([{ from: iso('2026-08-20T09:00:00Z'), until: iso('2026-08-20T12:00:00Z') }])
  })
})

describe('clipInterval', () => {
  it('recorta intervalos que excedem o período', () => {
    const clipped = clipInterval(
      { from: iso('2026-08-20T08:00:00Z'), until: iso('2026-08-20T13:00:00Z') },
      iso('2026-08-20T09:00:00Z'),
      iso('2026-08-20T12:00:00Z')
    )
    expect(clipped).toEqual({ from: iso('2026-08-20T09:00:00Z'), until: iso('2026-08-20T12:00:00Z') })
  })

  it('devolve null quando não há interseção', () => {
    const clipped = clipInterval(
      { from: iso('2026-08-20T08:00:00Z'), until: iso('2026-08-20T09:00:00Z') },
      iso('2026-08-20T10:00:00Z'),
      iso('2026-08-20T12:00:00Z')
    )
    expect(clipped).toBeNull()
  })
})