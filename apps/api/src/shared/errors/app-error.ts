import type { ErrorCode } from '@timeflow/types'

export class AppError extends Error {
  readonly statusCode: number
  readonly code: ErrorCode | string
  readonly details?: unknown

  constructor(
    statusCode: number,
    code: ErrorCode | string,
    message: string,
    details?: unknown
  ) {
    super(message)
    this.name = 'AppError'
    this.statusCode = statusCode
    this.code = code
    this.details = details
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Dados inválidos.', details?: unknown) {
    super(422, 'VALIDATION_INVALID_DATA', message, details)
    this.name = 'ValidationError'
  }
}

export class AuthenticationError extends AppError {
  constructor(code: ErrorCode | string = 'AUTH_UNAUTHORIZED', message = 'Não autenticado.', details?: unknown) {
    super(401, code, message, details)
    this.name = 'AuthenticationError'
  }
}

export class AuthorizationError extends AppError {
  constructor(message = 'Sem permissão para executar esta operação.', details?: unknown) {
    super(403, 'PERMISSION_DENIED', message, details)
    this.name = 'AuthorizationError'
  }
}

export class NotFoundError extends AppError {
  constructor(code: ErrorCode | string = 'NOT_FOUND', message = 'Recurso não encontrado.', details?: unknown) {
    super(404, code, message, details)
    this.name = 'NotFoundError'
  }
}

export class ConflictError extends AppError {
  constructor(code: ErrorCode | string = 'EVENT_CONFLICT', message = 'Conflito detectado.', details?: unknown) {
    super(409, code, message, details)
    this.name = 'ConflictError'
  }
}

export class BadRequestError extends AppError {
  constructor(code: ErrorCode | string = 'BAD_REQUEST', message = 'Requisição inválida.', details?: unknown) {
    super(400, code, message, details)
    this.name = 'BadRequestError'
  }
}

export class RateLimitError extends AppError {
  constructor(message = 'Demasiados pedidos. Tente novamente mais tarde.') {
    super(429, 'RATE_LIMIT_EXCEEDED', message)
    this.name = 'RateLimitError'
  }
}

export class InternalServerError extends AppError {
  constructor(message = 'Erro interno do servidor.', details?: unknown) {
    super(500, 'INTERNAL_SERVER_ERROR', message, details)
    this.name = 'InternalServerError'
  }
}