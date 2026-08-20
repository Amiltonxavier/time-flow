import type { FastifyInstance } from 'fastify'
import { authorize } from '../../app/plugins/auth-guard.js'
import { ok, list } from '../../shared/helpers/response.js'
import { buildMeta, toPagination } from '../../shared/utils/pagination.js'
import { meetingRequestService } from './meeting-request-service.js'
import {
  createMeetingRequestBodySchema,
  decideMeetingRequestBodySchema,
  listMeetingRequestsQuerySchema,
  meetingRequestParamsSchema,
  rescheduleMeetingRequestBodySchema
} from './meeting-request-schemas.js'

export default async function meetingRequestRoutes(app: FastifyInstance) {
  app.get('/', {
    preHandler: authorize('meeting-request:read'),
    schema: { tags: ['meeting-requests'], summary: 'Listar pedidos de reunião', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const query = listMeetingRequestsQuerySchema.parse(request.query)
    const { rows, total } = await meetingRequestService.list(actor.organizationId, {
      status: query.status,
      calendarId: query.calendarId,
      ...toPagination(query)
    })
    return list(reply, rows, buildMeta(query.page, query.limit, total))
  })

  app.get('/:id', {
    preHandler: authorize('meeting-request:read'),
    schema: { tags: ['meeting-requests'], summary: 'Obter pedido de reunião', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = meetingRequestParamsSchema.parse(request.params)
    const meetingRequest = await meetingRequestService.getById(actor.organizationId, id)
    return ok(reply, meetingRequest)
  })

  app.post('/', {
    preHandler: authorize('meeting-request:create'),
    schema: { tags: ['meeting-requests'], summary: 'Criar pedido de reunião', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const body = createMeetingRequestBodySchema.parse(request.body)
    const meetingRequest = await meetingRequestService.create({
      organizationId: actor.organizationId,
      requesterId: actor.userId,
      calendarId: body.calendarId,
      title: body.title,
      description: body.description,
      requestedStartAt: new Date(body.requestedStartAt),
      requestedEndAt: new Date(body.requestedEndAt),
      suggestedSlots: body.suggestedSlots,
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : undefined
    })
    return ok(reply, meetingRequest)
  })

  app.post('/:id/approve', {
    preHandler: authorize('meeting-request:approve'),
    schema: { tags: ['meeting-requests'], summary: 'Aprovar pedido (cria evento MEETING confirmado)', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = meetingRequestParamsSchema.parse(request.params)
    const meetingRequest = await meetingRequestService.approve(actor.organizationId, id, actor.userId, {
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? undefined
    })
    return ok(reply, meetingRequest)
  })

  app.post('/:id/decline', {
    preHandler: authorize('meeting-request:approve'),
    schema: { tags: ['meeting-requests'], summary: 'Recusar pedido', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = meetingRequestParamsSchema.parse(request.params)
    const body = decideMeetingRequestBodySchema.parse(request.body)
    const meetingRequest = await meetingRequestService.decline(actor.organizationId, id, actor.userId, body.reason, {
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? undefined
    })
    return ok(reply, meetingRequest)
  })

  app.post('/:id/reschedule', {
    preHandler: authorize('meeting-request:approve'),
    schema: { tags: ['meeting-requests'], summary: 'Propor novo horário para o pedido', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = meetingRequestParamsSchema.parse(request.params)
    const body = rescheduleMeetingRequestBodySchema.parse(request.body)
    const meetingRequest = await meetingRequestService.reschedule(actor.organizationId, id, actor.userId, {
      requestedStartAt: new Date(body.requestedStartAt),
      requestedEndAt: new Date(body.requestedEndAt),
      suggestedSlots: body.suggestedSlots
    }, {
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? undefined
    })
    return ok(reply, meetingRequest)
  })

  app.post('/:id/cancel', {
    preHandler: authorize('meeting-request:create'),
    schema: { tags: ['meeting-requests'], summary: 'Cancelar pedido (solicitante)', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = meetingRequestParamsSchema.parse(request.params)
    const meetingRequest = await meetingRequestService.cancel(actor.organizationId, id, actor.userId, {
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? undefined
    })
    return ok(reply, meetingRequest)
  })
}