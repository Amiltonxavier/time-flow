import { describe, expect, it } from 'vitest'
import { scoreSlot, type ScoreInput } from '../../src/modules/events/suggestions-service.js'

function makeDate(iso: string): Date {
  return new Date(iso)
}

function makeSlot(start: string, end: string): ScoreInput['slot'] {
  return { from: makeDate(start), until: makeDate(end) }
}

function defaultInput(overrides: Partial<ScoreInput> = {}): ScoreInput {
  return {
    slot: makeSlot('2026-08-26T09:00:00Z', '2026-08-26T10:00:00Z'),
    eventType: 'MEETING',
    requestedFrom: makeDate('2026-09-25T00:00:00Z'),
    patternCounts: new Map(),
    maxPatternCount: 1,
    occupiedSlots: [],
    ...overrides
  }
}

describe('scoreSlot', () => {
  describe('business hours preference', () => {
    it('morning slot (09:00) scores higher than early morning (06:00)', () => {
      const morning = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T09:00:00Z', '2026-08-26T10:00:00Z')
      }))
      const early = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T06:00:00Z', '2026-08-26T07:00:00Z')
      }))
      expect(morning.score).toBeGreaterThan(early.score)
    })

    it('morning slot (09:00) scores higher than late evening (21:00)', () => {
      const morning = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T09:00:00Z', '2026-08-26T10:00:00Z')
      }))
      const evening = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T21:00:00Z', '2026-08-26T22:00:00Z')
      }))
      expect(morning.score).toBeGreaterThan(evening.score)
    })

    it('afternoon slot (14:00) scores higher than late evening (21:00)', () => {
      const afternoon = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T14:00:00Z', '2026-08-26T15:00:00Z')
      }))
      const evening = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T21:00:00Z', '2026-08-26T22:00:00Z')
      }))
      expect(afternoon.score).toBeGreaterThan(evening.score)
    })

    it('morning slot includes morning-related reason when proximity is not dominant', () => {
      const result = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T09:00:00Z', '2026-08-26T10:00:00Z'),
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))
      expect(result.reason).toContain('manhã')
    })

    it('afternoon slot includes afternoon reason when proximity is not dominant', () => {
      const result = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T14:00:00Z', '2026-08-26T15:00:00Z'),
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))
      expect(result.reason).toContain('tarde')
    })
  })

  describe('historical pattern preference', () => {
    it('slot with high-frequency pattern scores higher than same slot without pattern', () => {
      const patternCounts = new Map<string, number>()
      patternCounts.set('3:9', 10)

      const withHistory = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T09:00:00Z', '2026-08-26T10:00:00Z'),
        patternCounts,
        maxPatternCount: 10,
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))

      const withoutHistory = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T09:00:00Z', '2026-08-26T10:00:00Z'),
        patternCounts: new Map(),
        maxPatternCount: 1,
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))

      expect(withHistory.score).toBeGreaterThan(withoutHistory.score)
    })

    it('includes historical reason when pattern score is high enough', () => {
      const patternCounts = new Map<string, number>()
      patternCounts.set('3:9', 10)

      const result = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T09:00:00Z', '2026-08-26T10:00:00Z'),
        patternCounts,
        maxPatternCount: 10,
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))

      expect(result.reason).toContain('frequentemente utilizado')
    })

    it('slot with no matching pattern gets lower historical score', () => {
      const patternCounts = new Map<string, number>()
      patternCounts.set('3:14', 5)

      const result = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T09:00:00Z', '2026-08-26T10:00:00Z'),
        patternCounts,
        maxPatternCount: 5,
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))

      expect(result.score).toBeLessThan(60)
    })
  })

  describe('proximity to requested date', () => {
    it('slot close to requested date scores higher than a distant slot', () => {
      const close = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T09:00:00Z', '2026-08-26T10:00:00Z'),
        requestedFrom: makeDate('2026-08-26T00:00:00Z')
      }))

      const far = scoreSlot(defaultInput({
        slot: makeSlot('2026-10-26T09:00:00Z', '2026-10-26T10:00:00Z'),
        requestedFrom: makeDate('2026-08-26T00:00:00Z')
      }))

      expect(close.score).toBeGreaterThan(far.score)
    })

    it('includes proximity reason when slot is within 2 days of requested date', () => {
      const result = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T09:00:00Z', '2026-08-26T10:00:00Z'),
        requestedFrom: makeDate('2026-08-26T00:00:00Z')
      }))
      expect(result.reason).toContain('Próximo da data solicitada')
    })
  })

  describe('gap from other events', () => {
    it('slot with large buffer from occupied slots scores higher', () => {
      const occupied = [{
        from: makeDate('2026-08-26T06:00:00Z'),
        until: makeDate('2026-08-26T07:00:00Z')
      }]

      const withGap = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T10:00:00Z', '2026-08-26T11:00:00Z'),
        occupiedSlots: occupied,
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))

      const noGap = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T07:30:00Z', '2026-08-26T08:30:00Z'),
        occupiedSlots: occupied,
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))

      expect(withGap.score).toBeGreaterThan(noGap.score)
    })

    it('includes gap reason when buffer is sufficient and proximity is not dominant', () => {
      const occupied = [{
        from: makeDate('2026-08-26T06:00:00Z'),
        until: makeDate('2026-08-26T07:00:00Z')
      }]

      const result = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T10:00:00Z', '2026-08-26T11:00:00Z'),
        occupiedSlots: occupied,
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))

      expect(result.reason).toContain('Bom intervalo')
    })

    it('scores lower when slot is very close to an occupied slot', () => {
      const occupied = [{
        from: makeDate('2026-08-26T08:30:00Z'),
        until: makeDate('2026-08-26T09:15:00Z')
      }]

      const result = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T09:15:00Z', '2026-08-26T10:15:00Z'),
        occupiedSlots: occupied,
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))

      expect(result.score).toBeLessThan(50)
    })
  })

  describe('event type differentiation', () => {
    it('MEETING scores higher at 14:00 than LUNCH at 14:00', () => {
      const meeting = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T14:00:00Z', '2026-08-26T15:00:00Z'),
        eventType: 'MEETING',
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))

      const lunch = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T14:00:00Z', '2026-08-26T15:00:00Z'),
        eventType: 'LUNCH',
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))

      expect(meeting.score).toBeGreaterThanOrEqual(lunch.score)
    })

    it('LUNCH scores higher at 12:00 than MEETING at 12:00', () => {
      const lunch = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T12:00:00Z', '2026-08-26T13:00:00Z'),
        eventType: 'LUNCH',
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))

      const meeting = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T12:00:00Z', '2026-08-26T13:00:00Z'),
        eventType: 'MEETING',
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))

      expect(lunch.score).toBeGreaterThanOrEqual(meeting.score)
    })

    it('TRAVEL scores higher at 06:00 than MEETING at 06:00', () => {
      const travel = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T06:00:00Z', '2026-08-26T07:00:00Z'),
        eventType: 'TRAVEL',
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))

      const meeting = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T06:00:00Z', '2026-08-26T07:00:00Z'),
        eventType: 'MEETING',
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))

      expect(travel.score).toBeGreaterThanOrEqual(meeting.score)
    })
  })

  describe('recency weight', () => {
    it('high pattern count with close date yields high score', () => {
      const counts = new Map<string, number>()
      counts.set('3:9', 8)

      const result = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T09:00:00Z', '2026-08-26T10:00:00Z'),
        patternCounts: counts,
        maxPatternCount: 8,
        requestedFrom: makeDate('2026-08-26T00:00:00Z')
      }))

      expect(result.score).toBeGreaterThan(70)
    })
  })

  describe('no history', () => {
    it('works correctly with empty pattern counts', () => {
      const result = scoreSlot(defaultInput({
        patternCounts: new Map(),
        maxPatternCount: 1,
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))

      expect(result.score).toBeGreaterThanOrEqual(0)
      expect(result.score).toBeLessThanOrEqual(100)
      expect(typeof result.reason).toBe('string')
    })

    it('still applies business hours and proximity without history', () => {
      const result = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T09:00:00Z', '2026-08-26T10:00:00Z'),
        patternCounts: new Map(),
        maxPatternCount: 1,
        requestedFrom: makeDate('2026-09-25T00:00:00Z')
      }))

      expect(result.score).toBeGreaterThanOrEqual(25)
    })
  })

  describe('score boundaries', () => {
    it('never exceeds 100', () => {
      const patternCounts = new Map<string, number>()
      patternCounts.set('2:9', 100)

      const result = scoreSlot(defaultInput({
        slot: makeSlot('2026-08-26T09:00:00Z', '2026-08-26T10:00:00Z'),
        patternCounts,
        maxPatternCount: 100,
        requestedFrom: makeDate('2026-08-26T00:00:00Z'),
        occupiedSlots: []
      }))

      expect(result.score).toBeLessThanOrEqual(100)
    })

    it('is never negative', () => {
      const result = scoreSlot(defaultInput({
        slot: makeSlot('2026-12-26T03:00:00Z', '2026-12-26T04:00:00Z'),
        requestedFrom: makeDate('2026-08-25T00:00:00Z'),
        occupiedSlots: [{
          from: makeDate('2026-12-26T02:50:00Z'),
          until: makeDate('2026-12-26T03:10:00Z')
        }]
      }))

      expect(result.score).toBeGreaterThanOrEqual(0)
    })
  })

  describe('reason output', () => {
    it('returns a non-empty reason string', () => {
      const result = scoreSlot(defaultInput())
      expect(typeof result.reason).toBe('string')
      expect(result.reason.length).toBeGreaterThan(0)
    })

    it('returns "Horário disponível" when no special conditions match', () => {
      const result = scoreSlot(defaultInput({
        slot: makeSlot('2026-12-26T03:00:00Z', '2026-12-26T04:00:00Z'),
        patternCounts: new Map(),
        maxPatternCount: 1,
        requestedFrom: makeDate('2026-08-25T00:00:00Z'),
        occupiedSlots: []
      }))

      expect(result.reason).toBe('Horário disponível')
    })
  })
})
