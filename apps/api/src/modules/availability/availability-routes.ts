import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { isoDateTimeSchema } from '@timeflow/validation'
import { authorize } from '../../app/plugins/auth-guard.js'
import { ok } from '../../shared/helpers/response.js'
import { availabilityService } from './availability-service.js'

const availabilityQuerySchema = z.object({
  personId: z.string().uuid().optional(),
  calendarId: z.string().uuid().optional(),
  from: isoDateTimeSchema,
  to: isoDateTimeSchema
}).refine((q) => new Date(q.to) > new Date(q.from), {
  message: 'to deve ser posterior a from',
  path: ['to']
}).refine((q) => q.personId || q.calendarId, {
  message: 'Indique personId ou calendarId',
  path: ['personId']
})

const nextQuerySchema = z
  .object({
    personId: z.string().uuid().optional(),
    calendarId: z.string().uuid().optional()
  })
  .refine((q) => q.personId || q.calendarId, {
    message: 'Indique personId ou calendarId',
    path: ['personId']
  })

export default async function availabilityRoutes(app: FastifyInstance) {
  app.get('/', {
    preHandler: authorize('availability:read'),
    schema: { tags: ['availability'], summary: 'Disponibilidade: ocupado, livre e próximo evento', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const query = availabilityQuerySchema.parse(request.query)
    const result = await availabilityService.getAvailability({
      organizationId: actor.organizationId,
      personId: query.personId,
      calendarId: query.calendarId,
      from: new Date(query.from),
      to: new Date(query.to)
    })
    return ok(reply, result)
  })

  app.get('/next', {
    preHandler: authorize('availability:read'),
    schema: { tags: ['availability'], summary: 'Próximo compromisso', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const query = nextQuerySchema.parse(request.query)
    const event = await availabilityService.findNextEvent({
      organizationId: actor.organizationId,
      personId: query.personId,
      calendarId: query.calendarId,
      from: new Date(),
      to: new Date(Date.now() + 365 * 24 * 3600 * 1000)
    })
    return ok(reply, { event })
  })
}