import { describe, expect, it } from 'vitest'
import {
  ALLOWED_TRANSITIONS,
  assertMutable,
  assertTransition,
  canTransition
} from '../../src/modules/events/event-state-machine.js'
import { ConflictError } from '../../src/shared/errors/app-error.js'

describe('máquina de estados de eventos', () => {
  it('permite transições válidas', () => {
    expect(canTransition('DRAFT', 'CONFIRMED')).toBe(true)
    expect(canTransition('DRAFT', 'REQUESTED')).toBe(true)
    expect(canTransition('DRAFT', 'CANCELLED')).toBe(true)
    expect(canTransition('REQUESTED', 'CONFIRMED')).toBe(true)
    expect(canTransition('CONFIRMED', 'IN_PROGRESS')).toBe(true)
    expect(canTransition('CONFIRMED', 'COMPLETED')).toBe(true)
    expect(canTransition('CONFIRMED', 'CANCELLED')).toBe(true)
    expect(canTransition('IN_PROGRESS', 'COMPLETED')).toBe(true)
    expect(canTransition('IN_PROGRESS', 'NO_SHOW')).toBe(true)
  })

  it('bloqueia transições arbitrárias', () => {
    expect(canTransition('CANCELLED', 'CONFIRMED')).toBe(false)
    expect(canTransition('COMPLETED', 'DRAFT')).toBe(false)
    expect(canTransition('DRAFT', 'COMPLETED')).toBe(false)
    expect(canTransition('REQUESTED', 'IN_PROGRESS')).toBe(false)
    expect(canTransition('NO_SHOW', 'COMPLETED')).toBe(false)
  })

  it('assertTransition lança ConflictError com código estável', () => {
    expect(() => assertTransition('COMPLETED', 'CONFIRMED', 'confirmar')).toThrow(ConflictError)
    try {
      assertTransition('COMPLETED', 'CONFIRMED', 'confirmar')
    } catch (error) {
      expect((error as ConflictError).code).toBe('EVENT_INVALID_TRANSITION')
    }
  })

  it('todo estado está registado na tabela de transições', () => {
    const statuses = ['DRAFT', 'REQUESTED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW'] as const
    for (const status of statuses) {
      expect(ALLOWED_TRANSITIONS[status]).toBeDefined()
    }
  })

  it('assertMutable rejeita alterações em estados terminais', () => {
    expect(() => assertMutable('CANCELLED')).toThrow(ConflictError)
    expect(() => assertMutable('COMPLETED')).toThrow(ConflictError)
    expect(() => assertMutable('NO_SHOW')).toThrow(ConflictError)
    expect(() => assertMutable('CONFIRMED')).not.toThrow()
  })
})