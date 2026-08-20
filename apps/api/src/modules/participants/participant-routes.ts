import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { authorize } from '../../app/plugins/auth-guard.js'
import { ok } from '../../shared/helpers/response.js'
import { participantService } from './participant-service.js'
import {
  addParticipantBodySchema,
  participantParamsSchema,
  updateParticipantBodySchema
} from './participant-schemas.js'

export async function participantRoutes(app: FastifyInstance) {
  app.get('/', {
    preHandler: authorize('event:read'),
    schema: { tags: ['participants'], summary: 'Listar participantes do evento', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { eventId } = z.object({ eventId: z.string().uuid() }).parse(request.params)
    const participants = await participantService.list(actor.organizationId, eventId)
    return ok(reply, participants)
  })

  app.post('/', {
    preHandler: authorize('event:update'),
    schema: { tags: ['participants'], summary: 'Adicionar participante', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { eventId } = z.object({ eventId: z.string().uuid() }).parse(request.params)
    const body = addParticipantBodySchema.parse(request.body)
    const participant = await participantService.add(actor.organizationId, eventId, actor.userId, body, {
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? undefined
    })
    return ok(reply, participant)
  })

  app.patch('/:participantId', {
    preHandler: authorize('event:update'),
    schema: { tags: ['participants'], summary: 'Atualizar participante', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { eventId, participantId } = participantParamsSchema.parse(request.params)
    const body = updateParticipantBodySchema.parse(request.body)
    const participant = await participantService.update(
      actor.organizationId,
      eventId,
      participantId,
      actor.userId,
      body,
      { ip: request.ip, userAgent: request.headers['user-agent'] ?? undefined }
    )
    return ok(reply, participant)
  })

  app.delete('/:participantId', {
    preHandler: authorize('event:update'),
    schema: { tags: ['participants'], summary: 'Remover participante', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { eventId, participantId } = participantParamsSchema.parse(request.params)
    await participantService.remove(actor.organizationId, eventId, participantId, actor.userId, {
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? undefined
    })
    return ok(reply, { removed: true })
  })
}