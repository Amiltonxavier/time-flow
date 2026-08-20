import type { FastifyInstance } from 'fastify'
import { authorize } from '../../app/plugins/auth-guard.js'
import { ok, list } from '../../shared/helpers/response.js'
import { buildMeta, toPagination } from '../../shared/utils/pagination.js'
import { auditService } from '../audit-logs/audit-service.js'
import { userService } from './user-service.js'
import {
  createUserBodySchema,
  listUsersQuerySchema,
  updateUserBodySchema,
  userParamsSchema
} from './user-schemas.js'

export default async function userRoutes(app: FastifyInstance) {
  app.get('/', {
    preHandler: authorize('user:read'),
    schema: { tags: ['users'], summary: 'Listar utilizadores da organização', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const query = listUsersQuerySchema.parse(request.query)
    const { rows, total } = await userService.list(actor.organizationId, {
      search: query.search,
      status: query.status,
      ...toPagination(query)
    })
    return list(reply, rows, buildMeta(query.page, query.limit, total))
  })

  app.get('/:id', {
    preHandler: authorize('user:read'),
    schema: { tags: ['users'], summary: 'Obter utilizador', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = userParamsSchema.parse(request.params)
    const user = await userService.getById(actor.organizationId, id)
    return ok(reply, user)
  })

  app.post('/', {
    preHandler: authorize('user:create'),
    schema: { tags: ['users'], summary: 'Criar utilizador', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const body = createUserBodySchema.parse(request.body)
    const user = await userService.create({
      organizationId: actor.organizationId,
      name: body.name,
      email: body.email,
      password: body.password,
      roleIds: body.roleIds
    })
    if (body.roleIds) {
      await userService.assignRoles(actor.organizationId, user.id, body.roleIds)
    }
    await auditService.record({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      action: 'USER_CREATE',
      resource: 'User',
      resourceId: user.id,
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? null
    })
    return ok(reply, user)
  })

  app.patch('/:id', {
    preHandler: authorize('user:update'),
    schema: { tags: ['users'], summary: 'Atualizar utilizador', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = userParamsSchema.parse(request.params)
    const body = updateUserBodySchema.parse(request.body)
    const user = await userService.update(actor.organizationId, id, body, actor.userId)
    await auditService.record({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      action: 'USER_UPDATE',
      resource: 'User',
      resourceId: user.id,
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? null
    })
    return ok(reply, user)
  })

  app.delete('/:id', {
    preHandler: authorize('user:delete'),
    schema: { tags: ['users'], summary: 'Eliminar utilizador (soft delete)', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = userParamsSchema.parse(request.params)
    await userService.delete(actor.organizationId, id, actor.userId)
    await auditService.record({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      action: 'USER_DELETE',
      resource: 'User',
      resourceId: id,
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? null
    })
    return ok(reply, { deleted: true })
  })
}