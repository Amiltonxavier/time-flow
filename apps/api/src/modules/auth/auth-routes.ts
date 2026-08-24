import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import {
  forgotPasswordBodySchema,
  loginBodySchema,
  refreshBodySchema,
  registerBodySchema,
  resetPasswordBodySchema,
  verifyEmailBodySchema
} from '@timeflow/validation'
import { authenticate } from '../../app/plugins/auth-guard.js'
import { ok } from '../../shared/helpers/response.js'
import { toJsonSchema } from '../../shared/helpers/zod-schema.js'
import { authService } from './auth-service.js'
import { auditService } from '../audit-logs/audit-service.js'
import { roleRepository } from '../roles/role-repository.js'

const paramsSchema = z.object({ userId: z.string().uuid() })

const registerJsonSchema = toJsonSchema(registerBodySchema)
const loginJsonSchema = toJsonSchema(loginBodySchema)
const refreshJsonSchema = toJsonSchema(refreshBodySchema)
const forgotPasswordJsonSchema = toJsonSchema(forgotPasswordBodySchema)
const resetPasswordJsonSchema = toJsonSchema(resetPasswordBodySchema)
const verifyEmailJsonSchema = toJsonSchema(verifyEmailBodySchema)

export default async function authRoutes(app: FastifyInstance) {
  app.post('/register', {
    schema: { tags: ['auth'], summary: 'Registar utilizador e organização', body: registerJsonSchema }
  }, async (request, reply) => {
    const body = registerBodySchema.parse(request.body)
    const result = await authService.register(body)
    await auditService.record({
      organizationId: result.user.organizationId,
      actorId: result.user.id,
      action: 'REGISTER',
      resource: 'User',
      resourceId: result.user.id,
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? null
    })
    return ok(reply, result)
  })

  app.post('/login', {
    config: { rateLimit: { max: 5, timeWindow: '1 minute' } },
    schema: { tags: ['auth'], summary: 'Autenticar e obter tokens', body: loginJsonSchema }
  }, async (request, reply) => {
    const body = loginBodySchema.parse(request.body)
    const result = await authService.login(body.email, body.password, {
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? undefined
    })
    await auditService.record({
      organizationId: result.user.organizationId,
      actorId: result.user.id,
      action: 'LOGIN',
      resource: 'User',
      resourceId: result.user.id,
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? null
    })
    return ok(reply, result)
  })

  app.post('/refresh', {
    schema: { tags: ['auth'], summary: 'Rotacionar refresh token', body: refreshJsonSchema }
  }, async (request, reply) => {
    const body = refreshBodySchema.parse(request.body)
    const tokens = await authService.refresh(body.refreshToken)
    return ok(reply, tokens)
  })

  app.post('/logout', {
    schema: { tags: ['auth'], summary: 'Revogar sessão', body: refreshJsonSchema }
  }, async (request, reply) => {
    const body = refreshBodySchema.parse(request.body)
    await authService.logout(body.refreshToken)
    return ok(reply, { loggedOut: true })
  })

  app.post('/logout-all', {
    preHandler: authenticate,
    schema: { tags: ['auth'], summary: 'Revogar todas as sessões', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    await authService.logoutAll(request.actor!.userId)
    return ok(reply, { loggedOut: true })
  })

  app.post('/forgot-password', {
    schema: { tags: ['auth'], summary: 'Solicitar recuperação de palavra-passe', body: forgotPasswordJsonSchema }
  }, async (request, reply) => {
    const body = forgotPasswordBodySchema.parse(request.body)
    const result = await authService.forgotPassword(body.email)
    return ok(reply, {
      message: 'Se o e-mail existir, será enviado um link de recuperação.',
      ...result
    })
  })

  app.post('/reset-password', {
    schema: { tags: ['auth'], summary: 'Definir nova palavra-passe', body: resetPasswordJsonSchema }
  }, async (request, reply) => {
    const body = resetPasswordBodySchema.parse(request.body)
    await authService.resetPassword(body.token, body.newPassword)
    return ok(reply, { reset: true })
  })

  app.post('/verify-email', {
    schema: { tags: ['auth'], summary: 'Confirmar e-mail', body: verifyEmailJsonSchema }
  }, async (request, reply) => {
    const body = verifyEmailBodySchema.parse(request.body)
    await authService.verifyEmail(body.token)
    return ok(reply, { verified: true })
  })

  app.get('/me', {
    preHandler: authenticate,
    schema: { tags: ['auth'], summary: 'Perfil do utilizador autenticado', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const permissions = await roleRepository.getPermissionKeys(actor.userId)
    return ok(reply, {
      id: actor.userId,
      name: actor.name,
      email: actor.email,
      organizationId: actor.organizationId,
      permissions
    })
  })

  app.delete('/sessions/:userId', {
    preHandler: authenticate,
    schema: { tags: ['auth'], summary: 'Revogar sessões de um utilizador (admin)', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const { userId } = paramsSchema.parse(request.params)
    await authService.logoutAll(userId)
    return ok(reply, { revoked: true })
  })
}