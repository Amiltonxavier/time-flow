import type { FastifyInstance } from 'fastify'
import { authorize } from '../../app/plugins/auth-guard.js'
import { ok, list } from '../../shared/helpers/response.js'
import { buildMeta, toPagination } from '../../shared/utils/pagination.js'
import { auditService } from '../audit-logs/audit-service.js'
import { locationService } from './location-service.js'
import {
  createLocationBodySchema,
  listLocationsQuerySchema,
  locationParamsSchema,
  updateLocationBodySchema
} from './location-schemas.js'

export default async function locationRoutes(app: FastifyInstance) {
  app.get('/', {
    preHandler: authorize('location:read'),
    schema: { tags: ['locations'], summary: 'Listar locais da organização', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const query = listLocationsQuerySchema.parse(request.query)
    const { rows, total } = await locationService.list(actor.organizationId, {
      search: query.search,
      type: query.type,
      ...toPagination(query)
    })
    return list(reply, rows, buildMeta(query.page, query.limit, total))
  })

  app.get('/:id', {
    preHandler: authorize('location:read'),
    schema: { tags: ['locations'], summary: 'Obter local', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = locationParamsSchema.parse(request.params)
    const location = await locationService.getById(actor.organizationId, id)
    return ok(reply, location)
  })

  app.post('/', {
    preHandler: authorize('location:create'),
    schema: { tags: ['locations'], summary: 'Criar local', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const body = createLocationBodySchema.parse(request.body)
    const location = await locationService.create({ organizationId: actor.organizationId, ...body })
    await auditService.record({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      action: 'LOCATION_CREATE',
      resource: 'Location',
      resourceId: location.id,
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? null
    })
    return ok(reply, location)
  })

  app.patch('/:id', {
    preHandler: authorize('location:update'),
    schema: { tags: ['locations'], summary: 'Atualizar local', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = locationParamsSchema.parse(request.params)
    const body = updateLocationBodySchema.parse(request.body)
    const location = await locationService.update(actor.organizationId, id, body)
    await auditService.record({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      action: 'LOCATION_UPDATE',
      resource: 'Location',
      resourceId: location.id,
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? null
    })
    return ok(reply, location)
  })

  app.delete('/:id', {
    preHandler: authorize('location:delete'),
    schema: { tags: ['locations'], summary: 'Eliminar local (soft delete)', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = locationParamsSchema.parse(request.params)
    await locationService.delete(actor.organizationId, id)
    await auditService.record({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      action: 'LOCATION_DELETE',
      resource: 'Location',
      resourceId: id,
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? null
    })
    return ok(reply, { deleted: true })
  })
}