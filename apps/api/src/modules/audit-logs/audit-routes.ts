import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { authorize } from '../../app/plugins/auth-guard.js'
import { list } from '../../shared/helpers/response.js'
import { buildMeta, toPagination } from '../../shared/utils/pagination.js'
import { paginationQuerySchema } from '@timeflow/validation'
import { auditRepository } from './audit-repository.js'

const listQuerySchema = paginationQuerySchema.extend({
  action: z.string().min(1).optional(),
  resource: z.string().min(1).optional()
})

export default async function auditRoutes(app: FastifyInstance) {
  app.get('/', {
    preHandler: authorize('audit:read'),
    schema: { tags: ['audit'], summary: 'Listar registos de auditoria', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const query = listQuerySchema.parse(request.query)
    const { rows, total } = await auditRepository.list(actor.organizationId, {
      action: query.action,
      resource: query.resource,
      ...toPagination(query)
    })
    return list(reply, rows, buildMeta(query.page, query.limit, total))
  })
}