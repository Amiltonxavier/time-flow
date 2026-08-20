import { describe, expect, it } from 'vitest'
import type { ApiResponse } from '@timeflow/types'
import { prisma } from '../../src/config/database.js'
import {
  authHeaders,
  createCalendar,
  createPerson,
  createTestApp,
  futureISO,
  registerUser
} from '../helpers/test-app.js'

async function seedMemberRole(): Promise<void> {
  const org = await prisma.organization.create({ data: { name: 'Roles Org', slug: `roles-${Date.now()}` } })
  await prisma.role.create({
    data: { organizationId: org.id, name: 'Membro', key: 'MEMBER', isSystem: true }
  })
}

async function setupAvailabilityContext() {
  await seedMemberRole()
  const app = await createTestApp()
  const user = await registerUser(app, {
    name: 'Secretária', email: `sec-${Date.now()}@avail.test`, password: 'senha-segura-123'
  })
  const role = await prisma.role.create({
    data: { organizationId: user.organizationId, name: 'Op', key: `OP_${Date.now()}` }
  })
  const permissions = await prisma.permission.findMany({
    where: { key: { in: [
      'event:read', 'event:create', 'calendar:read', 'calendar:update', 'calendar:create',
      'people:read', 'people:create', 'availability:read'
    ] } }
  })
  await prisma.rolePermission.createMany({
    data: permissions.map((p) => ({ roleId: role.id, permissionId: p.id }))
  })
  await prisma.userRole.create({ data: { userId: user.userId, roleId: role.id } })

  const personId = await createPerson(app, user.accessToken, 'Dr. João Manuel')
  const calendarId = await createCalendar(app, user.accessToken, personId)
  await prisma.calendarAccess.create({
    data: { calendarId, userId: user.userId, scope: 'write', grantedBy: user.userId }
  })
  return { app, user, personId, calendarId }
}

describe('availability', () => {
  it('reporta ocupado/livre e considera margens', async () => {
    const { app, user, personId, calendarId } = await setupAvailabilityContext()

    const baseStart = new Date(Date.now() + 48 * 3600_000)
    baseStart.setUTCHours(10, 0, 0, 0)
    const baseEnd = new Date(baseStart.getTime() + 3600_000)

    // evento com margens 15/15/15 → ocupa 09:45–11:15
    const create = await app.inject({
      method: 'POST',
      url: '/api/v1/events',
      headers: authHeaders(user.accessToken),
      payload: {
        calendarId,
        title: 'Reunião',
        type: 'MEETING',
        startAt: baseStart.toISOString(),
        endAt: baseEnd.toISOString(),
        preparationMargin: 15,
        delayMargin: 15,
        closingMargin: 15
      }
    })
    expect(create.statusCode).toBe(200)

    const from = new Date(baseStart.getTime() - 2 * 3600_000).toISOString()
    const to = new Date(baseEnd.getTime() + 2 * 3600_000).toISOString()

    const availability = await app.inject({
      method: 'GET',
      url: `/api/v1/availability?personId=${personId}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
      headers: authHeaders(user.accessToken)
    })
    expect(availability.statusCode).toBe(200)
    const body = availability.json() as ApiResponse<{
      occupied: Array<{ from: string; until: string }>
      free: Array<{ from: string; until: string }>
    }>
    if (!body.success) throw new Error(JSON.stringify(body.error))

    expect(body.data.occupied.length).toBe(1)
    expect(body.data.occupied[0]!.from).toBe(new Date(baseStart.getTime() - 15 * 60_000).toISOString())
    expect(body.data.occupied[0]!.until).toBe(new Date(baseEnd.getTime() + 15 * 60_000).toISOString())
    expect(body.data.free.length).toBeGreaterThan(0)

    await app.close()
  })

  it('encontra horários disponíveis para duração + margens', async () => {
    const { app, user, personId, calendarId } = await setupAvailabilityContext()

    // ocupação das 10:00 às 11:00 (sem margens)
    const baseStart = new Date(Date.now() + 48 * 3600_000)
    baseStart.setUTCHours(10, 0, 0, 0)
    const baseEnd = new Date(baseStart.getTime() + 3600_000)

    await app.inject({
      method: 'POST',
      url: '/api/v1/events',
      headers: authHeaders(user.accessToken),
      payload: {
        calendarId, title: 'Bloqueio', type: 'BLOCK',
        startAt: baseStart.toISOString(), endAt: baseEnd.toISOString()
      }
    })

    const from = new Date(baseStart.getTime() - 2 * 3600_000).toISOString()
    const to = new Date(baseEnd.getTime() + 2 * 3600_000).toISOString()

    const slots = await app.inject({
      method: 'POST',
      url: '/api/v1/scheduling/available-slots',
      headers: authHeaders(user.accessToken),
      payload: {
        personId,
        from,
        to,
        durationMinutes: 45,
        preparationMargin: 15,
        closingMargin: 15,
        stepMinutes: 15
      }
    })
    expect(slots.statusCode).toBe(200)
    const body = slots.json() as ApiResponse<{ slots: Array<{ from: string; until: string }> }>
    if (!body.success) throw new Error(JSON.stringify(body.error))

    // nenhum slot pode sobrepor a ocupação real do bloqueio (sem margens: 10:00–11:00)
    for (const slot of body.data.slots) {
      const start = new Date(slot.from).getTime()
      const slotOccupiedStart = start - 15 * 60_000
      const slotOccupiedEnd = start + (45 + 15) * 60_000
      const blocks = baseStart.getTime()
      const blocksUntil = baseEnd.getTime()
      if (slotOccupiedStart < blocksUntil && slotOccupiedEnd > blocks) {
        throw new Error(`slot ${slot.from} sobrepõe o bloqueio`)
      }
    }

    await app.close()
  })

  it('check-conflict identifica o evento causador', async () => {
    const { app, user, calendarId } = await setupAvailabilityContext()

    const baseStart = new Date(Date.now() + 48 * 3600_000)
    baseStart.setUTCHours(14, 0, 0, 0)
    const baseEnd = new Date(baseStart.getTime() + 3600_000)

    await app.inject({
      method: 'POST',
      url: '/api/v1/events',
      headers: authHeaders(user.accessToken),
      payload: {
        calendarId, title: 'Visita às instalações', type: 'VISIT',
        startAt: baseStart.toISOString(), endAt: baseEnd.toISOString()
      }
    })

    const conflict = await app.inject({
      method: 'POST',
      url: '/api/v1/scheduling/check-conflict',
      headers: authHeaders(user.accessToken),
      payload: {
        calendarId,
        startAt: new Date(baseStart.getTime() + 30 * 60_000).toISOString(),
        endAt: new Date(baseEnd.getTime() + 30 * 60_000).toISOString()
      }
    })
    expect(conflict.statusCode).toBe(200)
    const body = conflict.json() as ApiResponse<{ hasConflict: boolean; conflicts: Array<{ eventId: string; title: string }> }>
    if (!body.success) throw new Error(JSON.stringify(body.error))
    expect(body.data.hasConflict).toBe(true)
    expect(body.data.conflicts[0]!.title).toBe('Visita às instalações')

    await app.close()
  })

  it('próximo evento respeita estado e horário', async () => {
    const { app, user, calendarId } = await setupAvailabilityContext()

    await app.inject({
      method: 'POST',
      url: '/api/v1/events',
      headers: authHeaders(user.accessToken),
      payload: {
        calendarId, title: 'Futuro A', type: 'MEETING',
        startAt: futureISO(24), endAt: futureISO(25)
      }
    })
    await app.inject({
      method: 'POST',
      url: '/api/v1/events',
      headers: authHeaders(user.accessToken),
      payload: {
        calendarId, title: 'Futuro B', type: 'MEETING',
        startAt: futureISO(12), endAt: futureISO(13)
      }
    })

    const next = await app.inject({
      method: 'GET',
      url: `/api/v1/availability/next?calendarId=${calendarId}`,
      headers: authHeaders(user.accessToken)
    })
    expect(next.statusCode).toBe(200)
    const body = next.json() as ApiResponse<{ event: { title: string } | null }>
    if (!body.success) throw new Error(JSON.stringify(body.error))
    expect(body.data.event?.title).toBe('Futuro B')

    await app.close()
  })

  it('horário de trabalho restringe os slots sugeridos', async () => {
    const { app, user, calendarId } = await setupAvailabilityContext()

    // horário de trabalho: segunda a sexta, 08:00–12:00
    await app.inject({
      method: 'PUT',
      url: `/api/v1/calendars/${calendarId}/working-hours`,
      headers: authHeaders(user.accessToken),
      payload: {
        entries: [
          { dayOfWeek: 1, startMinutes: 8 * 60, endMinutes: 12 * 60 },
          { dayOfWeek: 2, startMinutes: 8 * 60, endMinutes: 12 * 60 },
          { dayOfWeek: 3, startMinutes: 8 * 60, endMinutes: 12 * 60 },
          { dayOfWeek: 4, startMinutes: 8 * 60, endMinutes: 12 * 60 },
          { dayOfWeek: 5, startMinutes: 8 * 60, endMinutes: 12 * 60 }
        ]
      }
    }).then((r) => expect(r.statusCode).toBe(200))

    // procurar slots nos próximos 14 dias, 09:00–18:00
    const from = new Date()
    from.setUTCHours(9, 0, 0, 0)
    const to = new Date(from.getTime() + 14 * 24 * 3600_000)

    const slots = await app.inject({
      method: 'POST',
      url: '/api/v1/scheduling/available-slots',
      headers: authHeaders(user.accessToken),
      payload: {
        calendarId,
        from: from.toISOString(),
        to: to.toISOString(),
        durationMinutes: 30,
        stepMinutes: 60
      }
    })
    const body = slots.json() as ApiResponse<{ slots: Array<{ from: string }> }>
    if (!body.success) throw new Error(JSON.stringify(body.error))

    if (body.data.slots.length > 0) {
      for (const slot of body.data.slots) {
        const hour = new Date(slot.from).getUTCHours()
        expect(hour).toBeGreaterThanOrEqual(8)
        expect(hour + 0.5).toBeLessThanOrEqual(12)
      }
    }

    await app.close()
  })
})