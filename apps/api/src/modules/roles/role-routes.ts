import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { ROLE_KEYS } from '@timeflow/types'
import { authorize } from '../../app/plugins/auth-guard.js'
import { ok } from '../../shared/helpers/response.js'
import { ConflictError, NotFoundError } from '../../shared/errors/app-error.js'
import { roleRepository } from './role-repository.js'
import { permissionService } from './permission-service.js'

const createRoleBodySchema = z.object({
  name: z.string().trim().min(2).max(80),
  key: z.string().trim().min(2).max(40),
  description: z.string().max(300).optional(),
  permissionKeys: z.array(z.string().min(1)).default([])
})

const assignRolesBodySchema = z.object({
  roleIds: z.array(z.string().uuid()).min(1, 'Pelo menos um perfil é obrigatório')
})

export default async function roleRoutes(app: FastifyInstance) {
  app.get('/', {
    preHandler: authorize('role:read'),
    schema: { tags: ['roles'], summary: 'Listar perfis da organização', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const roles = await roleRepository.listByOrganization(actor.organizationId)
    return ok(reply, roles)
  })

  app.get('/system', {
    preHandler: authorize('role:read'),
    schema: { tags: ['roles'], summary: 'Chaves de perfis de sistema', security: [{ bearerAuth: [] }] }
  }, async (_request, reply) => ok(reply, ROLE_KEYS))

  app.post('/', {
    preHandler: authorize('role:create'),
    schema: { tags: ['roles'], summary: 'Criar perfil personalizado', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const body = createRoleBodySchema.parse(request.body)

    const roles = await roleRepository.listByOrganization(actor.organizationId)
    if (roles.some((r) => r.key === body.key)) {
      throw new ConflictError('UNIQUE_CONSTRAINT_VIOLATION', 'Já existe um perfil com esta chave.')
    }

    const role = await roleRepository.create({
      organizationId: actor.organizationId,
      name: body.name,
      key: body.key,
      description: body.description,
      permissionKeys: body.permissionKeys
    })
    return ok(reply, role)
  })

  app.put('/users/:userId/roles', {
    preHandler: authorize('role:update'),
    schema: { tags: ['roles'], summary: 'Atribuir perfis a um utilizador', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { userId } = z.object({ userId: z.string().uuid() }).parse(request.params)
    const body = assignRolesBodySchema.parse(request.body)

    const roles = await roleRepository.listByOrganization(actor.organizationId)
    const validIds = new Set(roles.map((r) => r.id))
    for (const roleId of body.roleIds) {
      if (!validIds.has(roleId)) {
        throw new NotFoundError('ROLE_NOT_FOUND', 'Um dos perfis indicados não pertence à organização.')
      }
    }

    await roleRepository.setUserRoles(userId, body.roleIds)
    await permissionService.invalidateCache(userId)
    return ok(reply, { assigned: true, roleIds: body.roleIds })
  })
}