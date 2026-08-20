import fp from 'fastify-plugin'
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import { parseError } from '../../shared/errors/error-parser.js'

/**
 * Tratamento global de erros: converte qualquer erro em resposta padrão
 * { success: false, error: { code, message, details?, requestId } }.
 */
export default fp(async (app: FastifyInstance) => {
  app.setErrorHandler(async (error: unknown, request: FastifyRequest, reply: FastifyReply) => {
    const finalError = parseError(error)

    request.log.error(
      {
        errorCode: finalError.code,
        statusCode: finalError.statusCode,
        method: request.method,
        route: request.routeOptions.url,
        actorId: request.actor?.userId ?? null,
        organizationId: request.actor?.organizationId ?? null
      },
      'request failed'
    )

    return reply.status(finalError.statusCode).send({
      success: false,
      error: {
        code: finalError.code,
        message: finalError.message,
        ...(finalError.details !== undefined ? { details: finalError.details } : {}),
        requestId: request.requestId
      }
    })
  })
})