import pino from 'pino'
import { env } from '../../config/env.js'

const redactPaths = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.body.password',
  'req.body.newPassword',
  'req.body.refreshToken',
  'req.body.token',
  '*.passwordHash',
  '*.refreshTokenHash'
]

export const loggerOptions: pino.LoggerOptions = {
  level: env.LOG_LEVEL,
  redact: { paths: redactPaths, censor: '[REDACTED]' },
  transport:
    env.NODE_ENV === 'development'
      ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'HH:MM:ss' } }
      : undefined
}

export const logger = pino(loggerOptions)