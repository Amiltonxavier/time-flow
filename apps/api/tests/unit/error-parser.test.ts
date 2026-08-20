import { describe, expect, it } from 'vitest'
import { ZodError, z } from 'zod'
import { parseError } from '../../src/shared/errors/error-parser.js'
import {
  AppError,
  AuthenticationError,
  ConflictError,
  NotFoundError,
  ValidationError
} from '../../src/shared/errors/app-error.js'

describe('error-parser', () => {
  it('preserva AppError', () => {
    const error = new ConflictError('EVENT_CONFLICT', 'Conflito detectado.')
    const parsed = parseError(error)
    expect(parsed).toBeInstanceOf(ConflictError)
    expect(parsed.code).toBe('EVENT_CONFLICT')
    expect(parsed.statusCode).toBe(409)
  })

  it('converte ZodError em VALIDATION_INVALID_DATA com detalhes', () => {
    const schema = z.object({ email: z.email() })
    try {
      schema.parse({ email: 'invalido' })
    } catch (error) {
      const parsed = parseError(error as ZodError)
      expect(parsed).toBeInstanceOf(ValidationError)
      expect(parsed.code).toBe('VALIDATION_INVALID_DATA')
      expect(parsed.details).toHaveLength(1)
    }
  })

  it('converte erro Prisma P2002 (e-mail) em AUTH_EMAIL_ALREADY_EXISTS', () => {
    const prismaError = Object.assign(new Error('Unique constraint failed'), {
      code: 'P2002',
      meta: { target: ['email'] }
    })
    const parsed = parseError(prismaError)
    expect(parsed).toBeInstanceOf(ConflictError)
    expect(parsed.code).toBe('AUTH_EMAIL_ALREADY_EXISTS')
  })

  it('converte erro Prisma P2002 (participante) em PARTICIPANT_ALREADY_EXISTS', () => {
    const prismaError = Object.assign(new Error('Unique constraint failed'), {
      code: 'P2002',
      meta: { target: ['eventId', 'personId'] }
    })
    const parsed = parseError(prismaError)
    expect(parsed.code).toBe('PARTICIPANT_ALREADY_EXISTS')
  })

  it('converte erro Prisma P2025 em NOT_FOUND com modelo', () => {
    const prismaError = Object.assign(new Error("No 'Event' record was found"), {
      code: 'P2025'
    })
    const parsed = parseError(prismaError)
    expect(parsed).toBeInstanceOf(NotFoundError)
    expect(parsed.code).toBe('EVENT_NOT_FOUND')
  })

  it('converte erro JWT do Fastify em AUTH_UNAUTHORIZED', () => {
    const jwtError = Object.assign(new Error('Missing Authorization Header'), {
      code: 'FST_JWT_NO_AUTHORIZATION_IN_HEADER'
    })
    const parsed = parseError(jwtError)
    expect(parsed).toBeInstanceOf(AuthenticationError)
    expect(parsed.code).toBe('AUTH_UNAUTHORIZED')
  })

  it('converte rate limit em RATE_LIMIT_EXCEEDED', () => {
    const rateError = Object.assign(new Error('Rate limit exceeded'), {
      code: 'FST_ERR_RATE_LIMIT'
    })
    const parsed = parseError(rateError)
    expect(parsed.code).toBe('RATE_LIMIT_EXCEEDED')
    expect(parsed.statusCode).toBe(429)
  })

  it('erros desconhecidos tornam-se INTERNAL_SERVER_ERROR', () => {
    const parsed = parseError(new Error('algo misterioso'))
    expect(parsed).toBeInstanceOf(AppError)
    expect(parsed.code).toBe('INTERNAL_SERVER_ERROR')
    expect(parsed.statusCode).toBe(500)
  })
})