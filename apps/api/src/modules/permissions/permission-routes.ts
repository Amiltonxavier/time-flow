import type { FastifyInstance } from 'fastify'
import { authorize } from '../../app/plugins/auth-guard.js'
import { ok } from '../../shared/helpers/response.js'
import { prisma } from '../../config/database.js'

export default async function permissionRoutes(app: FastifyInstance) {
  app.get('/', {
    preHandler: authorize('role:read'),
    schema: { tags: ['permissions'], summary: 'Catálogo global de permissões', security: [{ bearerAuth: [] }] }
  }, async (_request, reply) => {
    const permissions = await prisma.permission.findMany({
      orderBy: [{ module: 'asc' }, { key: 'asc' }]
    })
    return ok(reply, permissions)
  })
}