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

describe('E2E — jornada completa', () => {
  it('registo → pessoa → agenda → evento → operações → pedido de reunião', async () => {
    await seedMemberRole()
    const app = await createTestApp()

    // 1. Registo e login
    const user = await registerUser(app, {
      name: 'Maria Silva',
      email: `maria-${Date.now()}@e2e.test`,
      password: 'senha-segura-123'
    })

    // 2. Conceder permissões completas de operação
    const role = await prisma.role.create({
      data: { organizationId: user.organizationId, name: 'Operador', key: `E2E_${Date.now()}` }
    })
    const permissions = await prisma.permission.findMany({
      where: { key: { in: [
        'calendar:read', 'calendar:create', 'calendar:update', 'calendar:delete',
        'event:read', 'event:create', 'event:update', 'event:cancel',
        'event:reschedule', 'event:postpone', 'event:complete',
        'people:read', 'people:create', 'people:update',
        'location:read', 'location:create', 'availability:read',
        'meeting-request:create', 'meeting-request:approve', 'meeting-request:read',
        'audit:read'
      ] } }
    })
    await prisma.rolePermission.createMany({
      data: permissions.map((p) => ({ roleId: role.id, permissionId: p.id }))
    })
    await prisma.userRole.create({ data: { userId: user.userId, roleId: role.id } })

    // 3. Pessoa
    const personId = await createPerson(app, user.accessToken, 'Dr. João Manuel')

    // 4. Agenda
    const calendarId = await createCalendar(app, user.accessToken, personId)
    await prisma.calendarAccess.create({
      data: { calendarId, userId: user.userId, scope: 'write', grantedBy: user.userId }
    })

    // 5. Local
    const location = await app.inject({
      method: 'POST',
      url: '/api/v1/locations',
      headers: authHeaders(user.accessToken),
      payload: { name: 'Sala de Reuniões A', type: 'ROOM', capacity: 12 }
    })
    const locationBody = location.json() as ApiResponse<{ id: string }>
    if (!locationBody.success) throw new Error(JSON.stringify(locationBody.error))
    const locationId = locationBody.data.id

    // 6. Criar evento
    const eventStart = futureISO(48)
    const eventEnd = futureISO(49)
    const create = await app.inject({
      method: 'POST',
      url: '/api/v1/events',
      headers: authHeaders(user.accessToken),
      payload: {
        calendarId,
        locationId,
        title: 'Reunião com Conselho',
        description: 'Reunião semanal',
        type: 'MEETING',
        startAt: eventStart,
        endAt: eventEnd,
        preparationMargin: 15,
        delayMargin: 15,
        closingMargin: 15
      }
    })
    expect(create.statusCode).toBe(200)
    const eventBody = create.json() as ApiResponse<{ id: string }>
    if (!eventBody.success) throw new Error(JSON.stringify(eventBody.error))
    const eventId = eventBody.data.id

    // 7. Participantes
    const participant = await app.inject({
      method: 'POST',
      url: `/api/v1/events/${eventId}/participants`,
      headers: authHeaders(user.accessToken),
      payload: { name: 'Consultor Externo', email: 'consultor@exemplo.pt', type: 'EXTERNAL', role: 'Consultor' }
    })
    expect(participant.statusCode).toBe(200)

    // 8. Confirmar
    const confirm = await app.inject({
      method: 'POST',
      url: `/api/v1/events/${eventId}/confirm`,
      headers: authHeaders(user.accessToken),
      payload: {}
    })
    expect(confirm.statusCode).toBe(200)

    // 9. Adiar
    const postpone = await app.inject({
      method: 'POST',
      url: `/api/v1/events/${eventId}/postpone`,
      headers: authHeaders(user.accessToken),
      payload: { newStartAt: futureISO(50), newEndAt: futureISO(51), reason: 'Aguardar parecer jurídico' }
    })
    expect(postpone.statusCode).toBe(200)

    // 10. Reagendar
    const reschedule = await app.inject({
      method: 'POST',
      url: `/api/v1/events/${eventId}/reschedule`,
      headers: authHeaders(user.accessToken),
      payload: { newStartAt: futureISO(72), newEndAt: futureISO(73), reason: 'Conflito com agenda externa' }
    })
    expect(reschedule.statusCode).toBe(200)

    // 11. Pedido de reunião → aprovar → evento MEETING criado
    const request = await app.inject({
      method: 'POST',
      url: '/api/v1/meeting-requests',
      headers: authHeaders(user.accessToken),
      payload: {
        calendarId,
        title: 'Fundação Horizonte',
        requestedStartAt: futureISO(96),
        requestedEndAt: futureISO(97)
      }
    })
    expect(request.statusCode).toBe(200)
    const requestBody = request.json() as ApiResponse<{ id: string }>
    if (!requestBody.success) throw new Error(JSON.stringify(requestBody.error))
    const requestId = requestBody.data.id

    const approve = await app.inject({
      method: 'POST',
      url: `/api/v1/meeting-requests/${requestId}/approve`,
      headers: authHeaders(user.accessToken),
      payload: {}
    })
    expect(approve.statusCode).toBe(200)
    const approvedBody = approve.json() as ApiResponse<{ event: { id: string } | null; eventId: string | null }>
    if (!approvedBody.success) throw new Error(JSON.stringify(approvedBody.error))

    // 12. Cancelar o evento original
    const cancel = await app.inject({
      method: 'POST',
      url: `/api/v1/events/${eventId}/cancel`,
      headers: authHeaders(user.accessToken),
      payload: { reason: 'Adiado para a próxima semana' }
    })
    expect(cancel.statusCode).toBe(200)

    // 13. Disponibilidade inclui os eventos ativos
    const availability = await app.inject({
      method: 'GET',
      url: `/api/v1/availability?personId=${personId}&from=${encodeURIComponent(futureISO(47))}&to=${encodeURIComponent(futureISO(120))}`,
      headers: authHeaders(user.accessToken)
    })
    expect(availability.statusCode).toBe(200)

    // 14. Auditoria registada
    const audit = await app.inject({
      method: 'GET',
      url: '/api/v1/audit-logs?limit=100',
      headers: authHeaders(user.accessToken)
    })
    expect(audit.statusCode).toBe(200)
    const auditBody = audit.json() as ApiResponse<unknown>
    if (!auditBody.success) throw new Error(JSON.stringify(auditBody.error))

    // 15. Health checks
    const health = await app.inject({ method: 'GET', url: '/health' })
    expect(health.statusCode).toBe(200)
    const ready = await app.inject({ method: 'GET', url: '/health/ready' })
    expect(ready.statusCode).toBe(200)

    await app.close()
  })

  it('accesso não autorizado é rejeitado em toda a API', async () => {
    await seedMemberRole()
    const app = await createTestApp()

    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/events',
      headers: { authorization: 'Bearer token-invalido' }
    })
    expect(response.statusCode).toBe(401)
    const body = response.json() as ApiResponse<never>
    if (body.success) throw new Error('esperava falha')
    expect(body.error.code).toBe('AUTH_UNAUTHORIZED')

    await app.close()
  })
})