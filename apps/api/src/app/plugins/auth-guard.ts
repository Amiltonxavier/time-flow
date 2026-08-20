import type { FastifyReply, FastifyRequest } from 'fastify'
import { AuthenticationError, AuthorizationError } from '../../shared/errors/app-error.js'
import type { Actor } from '../../shared/types/fastify.d.js'
import { PermissionService } from '../../modules/roles/permission-service.js'

export const permissionService = new PermissionService()

export async function authenticate(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
  try {
    await request.jwtVerify()
  } catch {
    throw new AuthenticationError('AUTH_UNAUTHORIZED', 'Não autenticado.')
  }

  const user = request.user
  if (!user || user.type !== 'access') {
    throw new AuthenticationError('AUTH_UNAUTHORIZED', 'Token inválido.')
  }

  request.actor = {
    userId: user.sub,
    organizationId: user.organizationId,
    email: user.email,
    name: user.name
  } satisfies Actor
}

export function authorize(permissionKey: string) {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    await authenticate(request, reply)
    const actor = request.actor as Actor
    const has = await permissionService.hasPermission(actor.userId, permissionKey)
    if (!has) {
      throw new AuthorizationError('Sem permissão para executar esta operação.')
    }
  }
}