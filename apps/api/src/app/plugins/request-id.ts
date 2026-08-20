import fp from 'fastify-plugin'
import { randomUUID } from 'node:crypto'
import type { FastifyInstance } from 'fastify'

/**
 * Garante X-Request-ID em todas as requisições.
 */
export default fp(async (app: FastifyInstance) => {
  app.addHook('onRequest', async (request, reply) => {
    const incoming = request.headers['x-request-id']
    const requestId = Array.isArray(incoming) ? incoming[0] : incoming
    request.requestId = requestId ?? randomUUID()
    reply.header('x-request-id', request.requestId)
  })
})