import type { FastifyInstance } from 'fastify'
import { authorize } from '../../app/plugins/auth-guard.js'
import { ok } from '../../shared/helpers/response.js'
import { checkConflict, findAvailableSlots } from './scheduling-service.js'
import { availableSlotsBodySchema, checkConflictBodySchema } from './scheduling-service.js'

export default async function schedulingRoutes(app: FastifyInstance) {
  app.post('/available-slots', {
    preHandler: authorize('availability:read'),
    schema: { tags: ['scheduling'], summary: 'Encontrar horários disponíveis', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const body = availableSlotsBodySchema.parse(request.body)
    const slots = await findAvailableSlots(actor, body)
    return ok(reply, { slots, count: slots.length })
  })

  app.post('/check-conflict', {
    preHandler: authorize('availability:read'),
    schema: { tags: ['scheduling'], summary: 'Verificar conflitos de um horário', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const body = checkConflictBodySchema.parse(request.body)
    const conflicts = await checkConflict(actor, body)
    return ok(reply, { hasConflict: conflicts.length > 0, conflicts })
  })
}