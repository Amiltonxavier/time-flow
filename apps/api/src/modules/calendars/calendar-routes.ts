import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { authorize } from '../../app/plugins/auth-guard.js'
import { ok, list } from '../../shared/helpers/response.js'
import { buildMeta, toPagination } from '../../shared/utils/pagination.js'
import { auditService } from '../audit-logs/audit-service.js'
import { calendarService } from './calendar-service.js'
import { icsService } from '../events/ics-service.js'
import {
  calendarParamsSchema,
  createCalendarBodySchema,
  grantAccessBodySchema,
  listCalendarsQuerySchema,
  updateCalendarBodySchema,
  workingHoursBodySchema
} from './calendar-schemas.js'

export default async function calendarRoutes(app: FastifyInstance) {
  app.get('/', {
    preHandler: authorize('calendar:read'),
    schema: { tags: ['calendars'], summary: 'Listar agendas da organização', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const query = listCalendarsQuerySchema.parse(request.query)
    const { rows, total } = await calendarService.list(actor.organizationId, {
      personId: query.personId,
      status: query.status,
      ...toPagination(query)
    })
    return list(reply, rows, buildMeta(query.page, query.limit, total))
  })

  app.get('/:id', {
    preHandler: authorize('calendar:read'),
    schema: { tags: ['calendars'], summary: 'Obter agenda', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = calendarParamsSchema.parse(request.params)
    const calendar = await calendarService.getById(actor.organizationId, id)
    return ok(reply, calendar)
  })

  app.post('/', {
    preHandler: authorize('calendar:create'),
    schema: { tags: ['calendars'], summary: 'Criar agenda', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const body = createCalendarBodySchema.parse(request.body)
    const calendar = await calendarService.create({ organizationId: actor.organizationId, ...body })
    await auditService.record({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      action: 'CALENDAR_CREATE',
      resource: 'Calendar',
      resourceId: calendar.id,
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? null
    })
    return ok(reply, calendar)
  })

  app.patch('/:id', {
    preHandler: authorize('calendar:update'),
    schema: { tags: ['calendars'], summary: 'Atualizar agenda (requer escopo de escrita)', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = calendarParamsSchema.parse(request.params)
    const body = updateCalendarBodySchema.parse(request.body)
    const calendar = await calendarService.update(actor.organizationId, id, actor.userId, body)
    await auditService.record({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      action: 'CALENDAR_UPDATE',
      resource: 'Calendar',
      resourceId: calendar.id,
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? null
    })
    return ok(reply, calendar)
  })

  app.delete('/:id', {
    preHandler: authorize('calendar:delete'),
    schema: { tags: ['calendars'], summary: 'Eliminar agenda (soft delete)', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = calendarParamsSchema.parse(request.params)
    await calendarService.delete(actor.organizationId, id, actor.userId)
    await auditService.record({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      action: 'CALENDAR_DELETE',
      resource: 'Calendar',
      resourceId: id,
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? null
    })
    return ok(reply, { deleted: true })
  })

  // Escopo de permissões por agenda
  app.post('/:id/access', {
    preHandler: authorize('calendar:update'),
    schema: { tags: ['calendars'], summary: 'Conceder acesso a utilizador (read|write)', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = calendarParamsSchema.parse(request.params)
    const body = grantAccessBodySchema.parse(request.body)
    await calendarService.grantAccess(actor.organizationId, id, {
      ...body,
      grantedBy: actor.userId
    })
    await auditService.record({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      action: 'CALENDAR_GRANT_ACCESS',
      resource: 'Calendar',
      resourceId: id,
      metadata: { userId: body.userId, scope: body.scope },
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? null
    })
    return ok(reply, { granted: true })
  })

  app.delete('/:id/access/:userId', {
    preHandler: authorize('calendar:update'),
    schema: { tags: ['calendars'], summary: 'Revogar acesso de utilizador', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = calendarParamsSchema.parse(request.params)
    const { userId } = z.object({ userId: z.string().uuid() }).parse(request.params)
    await calendarService.revokeAccess(actor.organizationId, id, userId)
    await auditService.record({
      organizationId: actor.organizationId,
      actorId: actor.userId,
      action: 'CALENDAR_REVOKE_ACCESS',
      resource: 'Calendar',
      resourceId: id,
      metadata: { userId },
      ip: request.ip,
      userAgent: request.headers['user-agent'] ?? null
    })
    return ok(reply, { revoked: true })
  })

  // Horário de trabalho
  app.put('/:id/working-hours', {
    preHandler: authorize('calendar:update'),
    schema: { tags: ['calendars'], summary: 'Definir horário de trabalho semanal', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = calendarParamsSchema.parse(request.params)
    const body = workingHoursBodySchema.parse(request.body)
    await calendarService.setWorkingHours(actor.organizationId, id, body.entries)
    return ok(reply, { updated: true, entries: body.entries.length })
  })

  app.get('/:id/working-hours', {
    preHandler: authorize('calendar:read'),
    schema: { tags: ['calendars'], summary: 'Obter horário de trabalho', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = calendarParamsSchema.parse(request.params)
    const workingHours = await calendarService.listWorkingHours(actor.organizationId, id)
    return ok(reply, workingHours)
  })

  // ── ICS Export ──────────────────────────────────────────────

  app.get('/:id/ical', {
    preHandler: authorize('calendar:read'),
    schema: { tags: ['calendars'], summary: 'Exportar agenda completa como ficheiro .ics', security: [{ bearerAuth: [] }] }
  }, async (request, reply) => {
    const actor = request.actor!
    const { id } = calendarParamsSchema.parse(request.params)
    const { ics, calendarName } = await icsService.generateCalendarIcs(actor.organizationId, id)
    const filename = `${calendarName.replace(/\s+/g, '-').toLowerCase()}.ics`
    return reply
      .header('Content-Type', 'text/calendar; charset=utf-8')
      .header('Content-Disposition', `attachment; filename="${filename}"`)
      .send(ics)
  })
}