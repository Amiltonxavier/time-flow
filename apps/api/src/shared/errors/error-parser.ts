import type { Prisma } from '@prisma/client'
import { ZodError } from 'zod'
import {
  AppError,
  AuthenticationError,
  BadRequestError,
  ConflictError,
  InternalServerError,
  NotFoundError,
  RateLimitError,
  ValidationError
} from './app-error.js'

const MODEL_NOT_FOUND_MAP: Record<string, { code: string; message: string }> = {
  User: { code: 'USER_NOT_FOUND', message: 'Utilizador não encontrado.' },
  Organization: { code: 'ORGANIZATION_NOT_FOUND', message: 'Organização não encontrada.' },
  Person: { code: 'NOT_FOUND', message: 'Pessoa não encontrada.' },
  Calendar: { code: 'CALENDAR_NOT_FOUND', message: 'Agenda não encontrada.' },
  Event: { code: 'EVENT_NOT_FOUND', message: 'Evento não encontrado.' },
  Participant: { code: 'PARTICIPANT_NOT_FOUND', message: 'Participante não encontrado.' },
  Location: { code: 'LOCATION_NOT_FOUND', message: 'Local não encontrado.' },
  MeetingRequest: { code: 'MEETING_REQUEST_NOT_FOUND', message: 'Pedido de reunião não encontrado.' },
  Session: { code: 'AUTH_SESSION_EXPIRED', message: 'Sessão expirada ou inexistente.' },
  Role: { code: 'ROLE_NOT_FOUND', message: 'Perfil não encontrado.' },
  Permission: { code: 'PERMISSION_NOT_FOUND', message: 'Permissão não encontrada.' },
  PasswordResetToken: { code: 'AUTH_INVALID_TOKEN', message: 'Token inválido ou expirado.' },
  EmailVerificationToken: { code: 'AUTH_INVALID_TOKEN', message: 'Token inválido ou expirado.' }
}

function mapUniqueViolation(meta: unknown): { code: string; message: string } {
  const target = Array.isArray(meta) ? (meta as string[]).join(',') : String(meta ?? '')
  if (target.includes('email')) {
    return { code: 'AUTH_EMAIL_ALREADY_EXISTS', message: 'Este e-mail já está associado a um registo existente.' }
  }
  if (target.includes('personId') || target.includes('eventId')) {
    return { code: 'PARTICIPANT_ALREADY_EXISTS', message: 'Este participante já está associado ao evento.' }
  }
  return { code: 'UNIQUE_CONSTRAINT_VIOLATION', message: 'Este recurso já está associado a um registo existente.' }
}

export function parseError(error: unknown): AppError {
  if (error instanceof AppError) return error

  if (error instanceof ZodError) {
    return new ValidationError(
      'Dados inválidos.',
      error.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message
      }))
    )
  }

  if (error instanceof Error) {
    // Prisma
    const prismaError = error as Prisma.PrismaClientKnownRequestError
    if (typeof prismaError.code === 'string') {
      if (prismaError.code === 'P2002') {
        const mapped = mapUniqueViolation((prismaError.meta as { target?: unknown } | undefined)?.target)
        return new ConflictError(mapped.code as never, mapped.message)
      }
      if (prismaError.code === 'P2025') {
        const model = prismaError.message.match(/No '([^']+)' record/)?.[1]
        const known = model ? MODEL_NOT_FOUND_MAP[model] : undefined
        const mapped = known ?? {
          code: 'NOT_FOUND',
          message: 'Registo não encontrado.'
        }
        return new NotFoundError(mapped.code as never, mapped.message)
      }
      if (prismaError.code === 'P2003') {
        return new BadRequestError('Referência inválida entre registos.')
      }
      if (prismaError.code === 'P2014') {
        return new ConflictError('UNIQUE_CONSTRAINT_VIOLATION', 'Violação de relação entre registos.')
      }
    }

    // Fastify validation / not found
    if ('code' in error && typeof error.code === 'string') {
      if (error.code === 'FST_ERR_VALIDATION') {
        return new ValidationError('Dados inválidos.', error.message)
      }
      if (error.code === 'FST_ERR_NOT_FOUND' || error.code === 'FST_ERR_ROUTE_NOT_FOUND') {
        return new NotFoundError('NOT_FOUND', 'Rota não encontrada.')
      }
      if (error.code === 'FST_JWT_NO_AUTHORIZATION_IN_HEADER' || error.code === 'FST_JWT_AUTHORIZATION_TOKEN_INVALID') {
        return new AuthenticationError('AUTH_UNAUTHORIZED', 'Não autenticado.')
      }
      if (error.code === 'FST_JWT_BAD_REQUEST' || error.code === 'FST_JWT_MISSING_SECRET') {
        return new AuthenticationError('AUTH_UNAUTHORIZED', 'Token inválido.')
      }
      if (error.code === 'FST_ERR_CTP_INVALID_MEDIA_TYPE') {
        return new BadRequestError('Content-Type inválido.')
      }
      if (error.code === 'FST_ERR_RATE_LIMIT') {
        return new RateLimitError()
      }
      if (error.code === 'FST_ERR_PROMISE_TIMEOUT') {
        return new InternalServerError()
      }
    }

    // Redis
    if (error.name === 'MaxRetriesPerRequestError' || error.name === 'ReplyError') {
      return new InternalServerError('Serviço de cache indisponível.')
    }
  }

  return new InternalServerError()
}