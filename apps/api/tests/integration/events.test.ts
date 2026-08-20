import { describe, expect, it } from 'vitest'
import type { ApiResponse } from '@timeflow/types'
import { prisma } from '../../src/config/database.js'
import {
  authHeaders,
  createCalendar,
  createPerson,
  createTestApp,
  futureISO,
  loginAs,
  registerUser
} from '../helpers/test-app.js'
import { passwordService } from '../../src/modules/auth/password-service.js'

async function seedMemberRole(): Promise<void> {
  const org = await prisma.organization.create({ data: { name: 'Roles Org', slug: `roles-${Date.now()}` } })
  await prisma.role.create({
    data: { organizationId: org.id, name: 'Membro', key: 'MEMBER', isSystem: true }
  })
}

async function setupEventContext() {
  await seedMemberRole()
  const app = await createTestApp()
  const user = await registerUser(app, {
    name: 'Rececionista A',
    email: `rec-${Date.now()}@events.test`,
    password: 'senha-segura-123'
  })
  // conceder permissões de evento ao utilizador
  const role = await prisma.role.create({
    data: { organizationId: user.organizationId, name: 'Op', key: `OP_${Date.now()}`, isSystem: false }
  })
  const permissions = await prisma.permission.findMany({
    where: { key: { in: [
      'calendar:read', 'calendar:create', 'calendar:update', 'calendar:delete',
      'event:read', 'event:create', 'event:update', 'event:cancel',
      'event:reschedule', 'event:postpone', 'event:complete',
      'people:read', 'people:create', 'people:update', 'location:read',
      'availability:read', 'meeting-request:create', 'meeting-request:approve', 'meeting-request:read'
    ] } }
  })
  await prisma.rolePermission.createMany({
    data: permissions.map((p) => ({ roleId: role.id, permissionId: p.id }))
  })
  await prisma.userRole.create({ data: { userId: user.userId, roleId: role.id } })

  const personId = await createPerson(app, user.accessToken, 'Dr. João Manuel')
  const calendarId = await createCalendar(app, user.accessToken, personId)
  // Escopo de escrita na agenda
  await prisma.calendarAccess.create({
    data: { calendarId, userId: user.userId, scope: 'write', grantedBy: user.userId }
  })

  return { app, user, personId, calendarId }
}

async function createEvent(app: any, token: string, calendarId: string, overrides: Record<string, unknown> = {}) {
  const response = await app.inject({
    method: 'POST',
    url: '/api/v1/events',
    headers: authHeaders(token),
    payload: {
      calendarId,
      title: 'Reunião com Conselho',
      type: 'MEETING',
      startAt: futureISO(24),
      endAt: futureISO(25),
      ...overrides
    }
  })
  const body = response.json() as ApiResponse<{ id: string }>
  return { status: response.statusCode, body }
}

describe('events — ciclo de vida', () => {
  it('cria um evento sem ser reunião e confirma-o', async () => {
    const { app, user, calendarId } = await setupEventContext()

    const created = await createEvent(app, user.accessToken, calendarId, {
      title: 'Visita às instalações',
      type: 'VISIT',
      startAt: futureISO(30),
      endAt: futureISO(31)
    })
    expect(created.status).toBe(200)
    if (!created.body.success) throw new Error(JSON.stringify(created.body.error))
    const eventId = created.body.data.id

    // confirma
    const confirm = await app.inject({
      method: 'POST',
      url: `/api/v1/events/${eventId}/confirm`,
      headers: authHeaders(user.accessToken),
      payload: {}
    })
    expect(confirm.statusCode).toBe(200)

    const dbEvent = await prisma.event.findUnique({ where: { id: eventId } })
    expect(dbEvent?.status).toBe('CONFIRMED')
    expect(dbEvent?.type).toBe('VISIT')

    // histórico criado
    const history = await prisma.eventHistory.count({ where: { eventId } })
    expect(history).toBeGreaterThanOrEqual(2)

    // auditoria criada
    const audit = await prisma.auditLog.count({ where: { resource: 'Event', resourceId: eventId } })
    expect(audit).toBeGreaterThanOrEqual(2)

    await app.close()
  })

  it('bloqueia criação de evento no passado', async () => {
    const { app, user, calendarId } = await setupEventContext()
    const created = await createEvent(app, user.accessToken, calendarId, {
      startAt: new Date(Date.now() - 3600_000).toISOString(),
      endAt: new Date(Date.now() + 3600_000).toISOString()
    })
    expect(created.status).toBe(400)
    if (created.body.success) throw new Error('esperava falha')
    expect(created.body.error.code).toBe('EVENT_IN_PAST')
    await app.close()
  })

  it('deteta conflito entre eventos (EVENT_CONFLICT)', async () => {
    const { app, user, calendarId } = await setupEventContext()

    const first = await createEvent(app, user.accessToken, calendarId, {
      title: 'Evento A',
      startAt: futureISO(24),
      endAt: futureISO(26)
    })
    expect(first.status).toBe(200)

    const second = await createEvent(app, user.accessToken, calendarId, {
      title: 'Evento B',
      startAt: futureISO(25),
      endAt: futureISO(27)
    })
    expect(second.status).toBe(409)
    if (second.body.success) throw new Error('esperava falha')
    expect(second.body.error.code).toBe('EVENT_CONFLICT')

    await app.close()
  })

  it('considera margens na detecção de conflitos', async () => {
    const { app, user, calendarId } = await setupEventContext()

    // 10:00 → 11:00 com margens 15/15/15 → ocupa até 11:15
    const baseStart = new Date(Date.now() + 48 * 3600_000)
    baseStart.setUTCHours(10, 0, 0, 0)
    const baseEnd = new Date(baseStart.getTime() + 3600_000)

    const first = await createEvent(app, user.accessToken, calendarId, {
      title: 'Com margens',
      startAt: baseStart.toISOString(),
      endAt: baseEnd.toISOString(),
      preparationMargin: 15,
      delayMargin: 15,
      closingMargin: 15
    })
    expect(first.status).toBe(200)

    // 11:15 → 12:00 — toca exatamente no fim da ocupação (não conflita)
    const touching = await createEvent(app, user.accessToken, calendarId, {
      title: 'Tocante',
      startAt: new Date(baseEnd.getTime() + 15 * 60_000).toISOString(),
      endAt: new Date(baseEnd.getTime() + 75 * 60_000).toISOString()
    })
    expect(touching.status).toBe(200)

    // 11:10 → 12:00 — sobrepõe os últimos 5 min de ocupação (conflita)
    const overlapping = await createEvent(app, user.accessToken, calendarId, {
      title: 'Sobreposto',
      startAt: new Date(baseEnd.getTime() + 10 * 60_000).toISOString(),
      endAt: new Date(baseEnd.getTime() + 70 * 60_000).toISOString()
    })
    expect(overlapping.status).toBe(409)
    if (overlapping.body.success) throw new Error('esperava falha')
    expect(overlapping.body.error.code).toBe('EVENT_CONFLICT')

    await app.close()
  })

  it('adiar, reagendar, cancelar e concluir preservam o histórico', async () => {
    const { app, user, calendarId } = await setupEventContext()
    const created = await createEvent(app, user.accessToken, calendarId, {
      title: 'Reunião de Direção',
      type: 'MEETING',
      startAt: futureISO(48),
      endAt: futureISO(49)
    })
    if (!created.body.success) throw new Error(JSON.stringify(created.body.error))
    const eventId = created.body.data.id

    await app.inject({
      method: 'POST', url: `/api/v1/events/${eventId}/confirm`,
      headers: authHeaders(user.accessToken), payload: {}
    })

    // adiar
    const postponed = await app.inject({
      method: 'POST', url: `/api/v1/events/${eventId}/postpone`,
      headers: authHeaders(user.accessToken),
      payload: { newStartAt: futureISO(50), newEndAt: futureISO(51), reason: 'Atraso do conselho' }
    })
    expect(postponed.statusCode).toBe(200)

    // reagendar
    const rescheduled = await app.inject({
      method: 'POST', url: `/api/v1/events/${eventId}/reschedule`,
      headers: authHeaders(user.accessToken),
      payload: { newStartAt: futureISO(72), newEndAt: futureISO(73), reason: 'Conflito com viagem oficial' }
    })
    expect(rescheduled.statusCode).toBe(200)

    // cancelar
    const cancelled = await app.inject({
      method: 'POST', url: `/api/v1/events/${eventId}/cancel`,
      headers: authHeaders(user.accessToken),
      payload: { reason: 'Cancelado por decisão da Direção' }
    })
    expect(cancelled.statusCode).toBe(200)

    const dbEvent = await prisma.event.findUnique({ where: { id: eventId } })
    expect(dbEvent?.status).toBe('CANCELLED')
    expect(dbEvent?.cancelledAt).not.toBeNull()
    expect(dbEvent?.cancellationReason).toBe('Cancelado por decisão da Direção')

    // histórico com estados anteriores preservados
    const history = await prisma.eventHistory.findMany({
      where: { eventId },
      orderBy: { createdAt: 'asc' }
    })
    const actions = history.map((h) => h.action)
    expect(actions).toContain('EVENT_CREATED')
    expect(actions).toContain('EVENT_CONFIRMED')
    expect(actions).toContain('EVENT_POSTPONED')
    expect(actions).toContain('EVENT_RESCHEDULED')
    expect(actions).toContain('EVENT_CANCELLED')

    const postponeEntry = history.find((h) => h.action === 'EVENT_POSTPONED')
    expect(postponeEntry?.fromJson).toBeTruthy()
    expect(postponeEntry?.toJson).toBeTruthy()
    expect(postponeEntry?.reason).toBe('Atraso do conselho')

    // cancelado não pode ser confirmado de novo
    const confirmAgain = await app.inject({
      method: 'POST', url: `/api/v1/events/${eventId}/confirm`,
      headers: authHeaders(user.accessToken), payload: {}
    })
    expect(confirmAgain.statusCode).toBe(409)

    await app.close()
  })

  it('evento cancelado liberta a disponibilidade', async () => {
    const { app, user, calendarId } = await setupEventContext()

    const created = await createEvent(app, user.accessToken, calendarId, {
      title: 'Bloqueio',
      type: 'BLOCK',
      startAt: futureISO(24),
      endAt: futureISO(25)
    })
    if (!created.body.success) throw new Error(JSON.stringify(created.body.error))
    const eventId = created.body.data.id

    const cancel = await app.inject({
      method: 'POST', url: `/api/v1/events/${eventId}/cancel`,
      headers: authHeaders(user.accessToken),
      payload: { reason: 'Já não necessário' }
    })
    expect(cancel.statusCode).toBe(200)

    const free = await createEvent(app, user.accessToken, calendarId, {
      title: 'Aproveita o espaço',
      startAt: futureISO(24),
      endAt: futureISO(25)
    })
    expect(free.status).toBe(200)

    await app.close()
  })

  it('bloqueia alteração de eventos concluídos', async () => {
    const { app, user, calendarId } = await setupEventContext()
    const created = await createEvent(app, user.accessToken, calendarId, {
      startAt: futureISO(24), endAt: futureISO(25)
    })
    if (!created.body.success) throw new Error(JSON.stringify(created.body.error))
    const eventId = created.body.data.id

    await app.inject({
      method: 'POST', url: `/api/v1/events/${eventId}/confirm`,
      headers: authHeaders(user.accessToken), payload: {}
    })
    const completed = await app.inject({
      method: 'POST', url: `/api/v1/events/${eventId}/complete`,
      headers: authHeaders(user.accessToken), payload: {}
    })
    expect(completed.statusCode).toBe(200)

    const update = await app.inject({
      method: 'PATCH', url: `/api/v1/events/${eventId}`,
      headers: authHeaders(user.accessToken),
      payload: { title: 'Tentativa de alteração' }
    })
    expect(update.statusCode).toBe(409)

    await app.close()
  })
})

describe('events — double booking (concorrência)', () => {
  it('duas criações simultâneas no mesmo horário: apenas uma vence', async () => {
    const { app, user, calendarId } = await setupEventContext()

    const payload = {
      calendarId,
      title: 'Horário disputado',
      type: 'MEETING',
      startAt: futureISO(24),
      endAt: futureISO(25)
    }

    const [a, b] = await Promise.all([
      app.inject({ method: 'POST', url: '/api/v1/events', headers: authHeaders(user.accessToken), payload }),
      app.inject({ method: 'POST', url: '/api/v1/events', headers: authHeaders(user.accessToken), payload })
    ])

    const statuses = [a.statusCode, b.statusCode].sort()
    expect(statuses).toEqual([200, 409])

    const count = await prisma.event.count({ where: { title: 'Horário disputado' } })
    expect(count).toBe(1)

    await app.close()
  })

  it('duas rececionistas simultâneas: uma vence, outra recebe EVENT_CONFLICT', async () => {
    const { app, user, calendarId } = await setupEventContext()

    // segunda rececionista NA MESMA organização (multi-tenancy: acesso entre
    // organizações é proibido por design — ver tenant-isolation.test.ts)
    const secondEmail = `rec-b-${Date.now()}@events.test`
    const secondPassword = 'senha-segura-123'
    const secondPasswordHash = await passwordService.hash(secondPassword)
    const secondUser = await prisma.user.create({
      data: {
        organizationId: user.organizationId,
        name: 'Rececionista B',
        email: secondEmail,
        passwordHash: secondPasswordHash,
        status: 'ACTIVE',
        emailVerifiedAt: new Date()
      }
    })
    const permissions = await prisma.permission.findMany({
      where: { key: { in: ['event:create', 'event:read', 'calendar:read'] } }
    })
    const role = await prisma.role.create({
      data: { organizationId: user.organizationId, name: 'Op2', key: `OP2_${Date.now()}` }
    })
    await prisma.rolePermission.createMany({
      data: permissions.map((p) => ({ roleId: role.id, permissionId: p.id }))
    })
    await prisma.userRole.create({ data: { userId: secondUser.id, roleId: role.id } })
    await prisma.calendarAccess.create({
      data: { calendarId, userId: secondUser.id, scope: 'write', grantedBy: user.userId }
    })

    const payload = {
      calendarId,
      title: 'Marca simultânea',
      type: 'AUDIENCE',
      startAt: futureISO(26),
      endAt: futureISO(27)
    }

    const [a, b] = await Promise.all([
      app.inject({ method: 'POST', url: '/api/v1/events', headers: authHeaders(user.accessToken), payload }),
      app.inject({
        method: 'POST', url: '/api/v1/events',
        headers: authHeaders((await loginAs(app, secondEmail, 'senha-segura-123')).accessToken),
        payload
      })
    ])

    const statuses = [a.statusCode, b.statusCode].sort()
    expect(statuses).toEqual([200, 409])

    const count = await prisma.event.count({ where: { title: 'Marca simultânea' } })
    expect(count).toBe(1)

    await app.close()
  })
})