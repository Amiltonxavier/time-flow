import type { FastifyInstance } from 'fastify'
import { authorize } from '../../app/plugins/auth-guard.js'
import { ok, list } from '../../shared/helpers/response.js'
import { buildMeta, toPagination } from '../../shared/utils/pagination.js'
import { auditService } from '../audit-logs/audit-service.js'
import { personService } from './person-service.js'
import {
  createPersonBodySchema,
  listPeopleQuerySchema,
  personParamsSchema,
  updatePersonBodySchema
} from './person-schemas.js'

export default async function personRoutes(app: FastifyInstance) {
  app.get('/', {
    preHandler: authorize('people:read'),
    schema: { tags: ['people'], summary: 'Listar pessoas da organização', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const query = listPeopleQuerySchema.parse(request.query)
    const { rows, total } = await personService.list(actor.organizationId, {
      search: query.search,
      status: query.status,
      ...toPagination(query)
    })
    return list(reply, rows, buildMeta(query.page, query.limit, total))
  })

  app.get('/:id', {
    preHandler: authorize('people:read'),
    schema: { tags: ['people'], summary: 'Obter pessoa', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = personParamsSchema.parse(request.params)
    const person = await personService.getById(actor.organizationId, id)
    return ok(reply, person)
  })

  app.post('/', {
    preHandler: authorize('people:create'),
    schema: { tags: ['people'], summary: 'Criar pessoa', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const body = createPersonBodySchema.parse(request.body)
    const person = await personService.create({
      organizationId: actor.organizationId,
      ...body,
      createdBy: actor.userId
    })
    await auditService.record({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      action: 'PERSON_CREATE',
      resource: 'Person',
      resourceId: person.id,
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? null
    })
    return ok(reply, person)
  })

  app.patch('/:id', {
    preHandler: authorize('people:update'),
    schema: { tags: ['people'], summary: 'Atualizar pessoa', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = personParamsSchema.parse(request.params)
    const body = updatePersonBodySchema.parse(request.body)
    const person = await personService.update(actor.organizationId, id, body)
    await auditService.record({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      action: 'PERSON_UPDATE',
      resource: 'Person',
      resourceId: person.id,
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? null
    })
    return ok(reply, person)
  })

  app.delete('/:id', {
    preHandler: authorize('people:delete'),
    schema: { tags: ['people'], summary: 'Eliminar pessoa (soft delete)', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = personParamsSchema.parse(request.params)
    await personService.delete(actor.organizationId, id)
    await auditService.record({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      action: 'PERSON_DELETE',
      resource: 'Person',
      resourceId: id,
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? null
    })
    return ok(reply, { deleted: true })
  })
}