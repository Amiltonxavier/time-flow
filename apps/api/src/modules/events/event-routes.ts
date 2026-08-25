import type { FastifyInstance } from 'fastify'
import { authorize } from '../../app/plugins/auth-guard.js'
import { ok, list } from '../../shared/helpers/response.js'
import { buildMeta, toPagination } from '../../shared/utils/pagination.js'
import { eventService } from './event-service.js'
import { icsService } from './ics-service.js'
import { icsImportService } from './ics-import-service.js'
import {
  cancelBodySchema,
  confirmBodySchema,
  createEventBodySchema,
  eventParamsSchema,
  listEventsQuerySchema,
  postponeBodySchema,
  rescheduleBodySchema,
  updateEventBodySchema
} from './event-schemas.js'
import { importIcsParamsSchema, importIcsBodySchema } from './ics-schemas.js'
import { suggestionsService } from './suggestions-service.js'
import { eventSuggestionsBodySchema } from './suggestions-schemas.js'
import { participantRoutes } from '../participants/participant-routes.js'
import { eventHistoryService } from '../event-history/event-history-service.js'

export default async function eventRoutes(app: FastifyInstance) {
  app.get('/', {
    preHandler: authorize('event:read'),
    schema: { tags: ['events'], summary: 'Listar eventos (filtros por pessoa, agenda, período, tipo, estado)', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const query = listEventsQuerySchema.parse(request.query)
    const { rows, total } = await eventService.list(
      actor.organizationId,
      {
        calendarId: query.calendarId,
        personId: query.personId,
        from: query.from ? new Date(query.from) : undefined,
        to: query.to ? new Date(query.to) : undefined,
        type: query.type,
        status: query.status,
        locationId: query.locationId,
        ...toPagination(query)
      },
      actor.userId
    )
    return list(reply, rows, buildMeta(query.page, query.limit, total))
  })

  app.get('/:id', {
    preHandler: authorize('event:read'),
    schema: { tags: ['events'], summary: 'Obter evento', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = eventParamsSchema.parse(request.params)
    const event = await eventService.getById(actor.organizationId, id, actor.userId)
    return ok(reply, event)
  })

  app.get('/:id/history', {
    preHandler: authorize('event:read'),
    schema: { tags: ['events'], summary: 'Histórico do evento', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = eventParamsSchema.parse(request.params)
    const query = toPagination({ page: 1, limit: 50 })
    const { rows, total } = await eventHistoryService.listByEvent(actor.organizationId, id, query.skip, query.take)
    return list(reply, rows, buildMeta(1, 50, total))
  })

  app.post('/', {
    preHandler: authorize('event:create'),
    schema: { tags: ['events'], summary: 'Criar evento (qualquer tipo — a reunião é um tipo de evento)', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const body = createEventBodySchema.parse(request.body)
    const event = await eventService.create({
      ...body,
      organizationId: actor.organizationId,
      createdBy: actor.userId,
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? undefined
    })
    return ok(reply, event)
  })

  app.patch('/:id', {
    preHandler: authorize('event:update'),
    schema: { tags: ['events'], summary: 'Atualizar evento', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = eventParamsSchema.parse(request.params)
    const body = updateEventBodySchema.parse(request.body)
    const event = await eventService.update(actor.organizationId, id, actor.userId, body, {
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? undefined
    })
    return ok(reply, event)
  })

  app.delete('/:id', {
    preHandler: authorize('event:update'),
    schema: { tags: ['events'], summary: 'Eliminar evento (soft delete)', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = eventParamsSchema.parse(request.params)
    await eventService.softDelete(actor.organizationId, id, actor.userId, {
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? undefined
    })
    return ok(reply, { deleted: true })
  })

  // Operações de estado — genéricas para qualquer tipo de evento
  app.post('/:id/confirm', {
    preHandler: authorize('event:update'),
    schema: { tags: ['events'], summary: 'Confirmar evento', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = eventParamsSchema.parse(request.params)
    const body = confirmBodySchema.parse(request.body)
    const event = await eventService.confirm(actor.organizationId, id, actor.userId, body.reason, {
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? undefined
    })
    return ok(reply, event)
  })

  app.post('/:id/postpone', {
    preHandler: authorize('event:postpone'),
    schema: { tags: ['events'], summary: 'Adiar evento', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = eventParamsSchema.parse(request.params)
    const body = postponeBodySchema.parse(request.body)
    const event = await eventService.postpone(actor.organizationId, id, actor.userId, body, {
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? undefined
    })
    return ok(reply, event)
  })

  app.post('/:id/reschedule', {
    preHandler: authorize('event:reschedule'),
    schema: { tags: ['events'], summary: 'Reagendar evento', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = eventParamsSchema.parse(request.params)
    const body = rescheduleBodySchema.parse(request.body)
    const event = await eventService.reschedule(actor.organizationId, id, actor.userId, body, {
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? undefined
    })
    return ok(reply, event)
  })

  app.post('/:id/cancel', {
    preHandler: authorize('event:cancel'),
    schema: { tags: ['events'], summary: 'Cancelar evento', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = eventParamsSchema.parse(request.params)
    const body = cancelBodySchema.parse(request.body)
    const event = await eventService.cancel(actor.organizationId, id, actor.userId, body.reason, {
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? undefined
    })
    return ok(reply, event)
  })

  app.post('/:id/complete', {
    preHandler: authorize('event:complete'),
    schema: { tags: ['events'], summary: 'Concluir evento', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = eventParamsSchema.parse(request.params)
    const event = await eventService.complete(actor.organizationId, id, actor.userId, {
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? undefined
    })
    return ok(reply, event)
  })

  app.post('/:id/start', {
    preHandler: authorize('event:update'),
    schema: { tags: ['events'], summary: 'Iniciar evento', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = eventParamsSchema.parse(request.params)
    const event = await eventService.start(actor.organizationId, id, actor.userId, {
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? undefined
    })
    return ok(reply, event)
  })

  // ── ICS Export ──────────────────────────────────────────────

  app.get('/:id/ical', {
    preHandler: authorize('event:read'),
    schema: { tags: ['events'], summary: 'Exportar evento como ficheiro .ics', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = eventParamsSchema.parse(request.params)
    const ics = await icsService.generateEventIcs(actor.organizationId, id)
    const filename = `evento-${id}.ics`
    return reply
      .header('Content-Type', 'text/calendar; charset=utf-8')
      .header('Content-Disposition', `attachment; filename="${filename}"`)
      .send(ics)
  })

  app.post('/import-ics/:calendarId', {
    preHandler: authorize('event:create'),
    schema: { tags: ['events'], summary: 'Importar eventos de ficheiro .ics para uma agenda', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { calendarId } = importIcsParamsSchema.parse(request.params)
    const body = importIcsBodySchema.parse(request.body ?? {})

    const parts = request.parts()
    let fileContent = ''

    for await (const part of parts) {
      if (part.type === 'file') {
        const buffer = await part.toBuffer()
        fileContent = buffer.toString('utf-8')
      }
    }

    if (!fileContent) {
      return reply.status(400).send({
        success: false,
        error: { code: 'ICS_NO_FILE', message: 'Nenhum ficheiro ICS fornecido.' }
      })
    }

    const result = await icsImportService.importToCalendar(
      actor.organizationId,
      calendarId,
      actor.userId,
      fileContent,
      { defaultType: body.defaultType, skipDuplicates: body.skipDuplicates },
      { ip: request.ip, userAgent: request.headers['user-agent'] ?? undefined }
    )

    return ok(reply, result)
  })

  // ── Suggestions ──────────────────────────────────────────────

  app.post('/suggestions', {
    preHandler: authorize('event:create'),
    schema: { tags: ['events'], summary: 'Sugestão inteligente de horários baseada em disponibilidade e histórico', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const body = eventSuggestionsBodySchema.parse(request.body)
    const suggestions = await suggestionsService.getSuggestions({
      organizationId: actor.organizationId,
      calendarId: body.calendarId,
      personId: body.personId,
      eventType: body.eventType,
      durationMinutes: body.durationMinutes,
      from: new Date(body.from),
      to: new Date(body.to),
      preparationMargin: body.preparationMargin,
      closingMargin: body.closingMargin
    })
    return ok(reply, { suggestions })
  })

  await app.register(participantRoutes, { prefix: '/:eventId/participants' })
}