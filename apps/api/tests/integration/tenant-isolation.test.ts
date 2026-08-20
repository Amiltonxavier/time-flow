import { describe, expect, it } from 'vitest'
import type { ApiResponse } from '@timeflow/types'
import { prisma } from '../../src/config/database.js'
import {
  authHeaders,
  createCalendar,
  createPerson,
  createTestApp,
  futureISO,
  grantPermissions,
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

describe('isolamento multi-tenant', () => {
  it('uma organização não acede aos dados de outra', async () => {
    await seedMemberRole()
    const app = await createTestApp()

    const orgA = await registerUser(app, {
      name: 'Org A', email: `a-${Date.now()}@iso.test`, password: 'senha-segura-123'
    })
    const orgB = await registerUser(app, {
      name: 'Org B', email: `b-${Date.now()}@iso.test`, password: 'senha-segura-123'
    })

    // A tem permissões de operação (criar pessoas/agendas/eventos)
    await grantPermissions(orgA.userId, orgA.organizationId, [
      'people:create', 'calendar:create', 'event:create', 'event:read',
      'people:read', 'calendar:read', 'availability:read'
    ])

    // B também pode criar eventos na sua própria organização
    await grantPermissions(orgB.userId, orgB.organizationId, [
      'people:create', 'calendar:create', 'event:create', 'event:read',
      'people:read', 'calendar:read'
    ])

    const personA = await createPerson(app, orgA.accessToken, 'Pessoa A')
    const calendarA = await createCalendar(app, orgA.accessToken, personA)

    // B também cria dados na sua organização
    await createPerson(app, orgB.accessToken, 'Pessoa B')

    // B tenta criar evento na agenda de A → a agenda não existe para B
    const createInForeign = await app.inject({
      method: 'POST',
      url: '/api/v1/events',
      headers: authHeaders(orgB.accessToken),
      payload: {
        calendarId: calendarA,
        title: 'Invasão',
        type: 'MEETING',
        startAt: futureISO(24),
        endAt: futureISO(25)
      }
    })
    expect(createInForeign.statusCode).toBe(404)
    const foreignBody = createInForeign.json() as ApiResponse<never>
    if (foreignBody.success) throw new Error('esperava falha')
    expect(foreignBody.error.code).toBe('CALENDAR_NOT_FOUND')

    // B não vê as pessoas de A
    const peopleB = await app.inject({
      method: 'GET', url: '/api/v1/people',
      headers: authHeaders(orgB.accessToken)
    })
    const peopleBBody = peopleB.json() as ApiResponse<Array<{ name: string }>>
    if (!peopleBBody.success) throw new Error(JSON.stringify(peopleBBody.error))
    const namesB = peopleBBody.data.map((p) => p.name)
    expect(namesB).toContain('Pessoa B')
    expect(namesB).not.toContain('Pessoa A')

    // A não vê as pessoas de B
    const peopleA = await app.inject({
      method: 'GET', url: '/api/v1/people',
      headers: authHeaders(orgA.accessToken)
    })
    const peopleABody = peopleA.json() as ApiResponse<Array<{ name: string }>>
    if (!peopleABody.success) throw new Error(JSON.stringify(peopleABody.error))
    const namesA = peopleABody.data.map((p) => p.name)
    expect(namesA).toContain('Pessoa A')
    expect(namesA).not.toContain('Pessoa B')

    await app.close()
  })

  it('permissão calendar:update não dá acesso a agendas sem escopo', async () => {
    await seedMemberRole()
    const app = await createTestApp()

    // Admin e secretária pertencem À MESMA organização
    const passwordHash = await passwordService.hash('senha-segura-123')
    const org = await prisma.organization.create({ data: { name: 'Org Admin', slug: `orgadm-${Date.now()}` } })
    await prisma.role.create({
      data: { organizationId: org.id, name: 'Membro', key: 'MEMBER', isSystem: true }
    })
    const admin = await prisma.user.create({
      data: {
        organizationId: org.id, name: 'Admin', email: `adm-${Date.now()}@iso.test`,
        passwordHash, status: 'ACTIVE', emailVerifiedAt: new Date()
      }
    })
    const secretaria = await prisma.user.create({
      data: {
        organizationId: org.id, name: 'Maria', email: `maria-${Date.now()}@iso.test`,
        passwordHash, status: 'ACTIVE', emailVerifiedAt: new Date()
      }
    })

    // dar permissões de escrita a Maria (via role)
    await grantPermissions(secretaria.id, org.id, [
      'event:create', 'event:read', 'calendar:read', 'calendar:update', 'people:read'
    ], 'SECRETARY_ISO')

    // admin consegue criar pessoas e agendas
    await grantPermissions(admin.id, org.id, [
      'people:create', 'people:read', 'calendar:create', 'calendar:read'
    ])

    const adminTokens = await loginAs(app, admin.email, 'senha-segura-123')
    const secretariaTokens = await loginAs(app, secretaria.email, 'senha-segura-123')

    const personId = await createPerson(app, adminTokens.accessToken, 'Director Geral')
    const calendarId = await createCalendar(app, adminTokens.accessToken, personId)

    // Maria NÃO tem escopo de escrita nesta agenda (apenas calendar:update global)
    const create = await app.inject({
      method: 'POST',
      url: '/api/v1/events',
      headers: authHeaders(secretariaTokens.accessToken),
      payload: {
        calendarId,
        title: 'Sem escopo',
        type: 'MEETING',
        startAt: futureISO(24),
        endAt: futureISO(25)
      }
    })
    expect(create.statusCode).toBe(403)
    const body = create.json() as ApiResponse<never>
    if (body.success) throw new Error('esperava falha')
    expect(body.error.code).toBe('PERMISSION_DENIED')

    // conceder escopo → passa a funcionar
    await prisma.calendarAccess.create({
      data: { calendarId, userId: secretaria.id, scope: 'write', grantedBy: admin.id }
    })
    const createOk = await app.inject({
      method: 'POST',
      url: '/api/v1/events',
      headers: authHeaders(secretariaTokens.accessToken),
      payload: {
        calendarId,
        title: 'Com escopo',
        type: 'VISIT',
        startAt: futureISO(26),
        endAt: futureISO(27)
      }
    })
    expect(createOk.statusCode).toBe(200)

    await app.close()
  })

  it('eventos privados são mascarados para quem não tem autorização', async () => {
    await seedMemberRole()
    const app = await createTestApp()

    // Admin e consultor na MESMA organização
    const passwordHash = await passwordService.hash('senha-segura-123')
    const org = await prisma.organization.create({ data: { name: 'Org Priv', slug: `orgpriv-${Date.now()}` } })
    await prisma.role.create({
      data: { organizationId: org.id, name: 'Membro', key: 'MEMBER', isSystem: true }
    })
    const admin = await prisma.user.create({
      data: {
        organizationId: org.id, name: 'Admin', email: `adm2-${Date.now()}@iso.test`,
        passwordHash, status: 'ACTIVE', emailVerifiedAt: new Date()
      }
    })
    const consultor = await prisma.user.create({
      data: {
        organizationId: org.id, name: 'Consultor', email: `con-${Date.now()}@iso.test`,
        passwordHash, status: 'ACTIVE', emailVerifiedAt: new Date()
      }
    })

    // permissões de leitura para o consultor
    await grantPermissions(consultor.id, org.id, ['event:read', 'calendar:read'], 'LEITOR_ISO')

    // admin consegue criar pessoas, agendas e eventos
    await grantPermissions(admin.id, org.id, [
      'people:create', 'people:read', 'calendar:create', 'calendar:read',
      'event:create', 'event:read'
    ])

    const adminTokens = await loginAs(app, admin.email, 'senha-segura-123')
    const consultorTokens = await loginAs(app, consultor.email, 'senha-segura-123')

    const personId = await createPerson(app, adminTokens.accessToken, 'Dr. João')
    const calendarId = await createCalendar(app, adminTokens.accessToken, personId)

    // o criador da agenda tem escopo de escrita
    await prisma.calendarAccess.create({
      data: { calendarId, userId: admin.id, scope: 'write', grantedBy: admin.id }
    })

    const create = await app.inject({
      method: 'POST',
      url: '/api/v1/events',
      headers: authHeaders(adminTokens.accessToken),
      payload: {
        calendarId,
        title: 'Consulta médica',
        type: 'PERSONAL',
        isPrivate: true,
        startAt: futureISO(30),
        endAt: futureISO(31)
      }
    })
    const createdBody = create.json() as ApiResponse<{ id: string }>
    if (!createdBody.success) throw new Error(JSON.stringify(createdBody.error))
    const eventId = createdBody.data.id

    const read = await app.inject({
      method: 'GET',
      url: `/api/v1/events/${eventId}`,
      headers: authHeaders(consultorTokens.accessToken)
    })
    expect(read.statusCode).toBe(200)
    const readBody = read.json() as ApiResponse<{ title: string; description: string | null }>
    if (!readBody.success) throw new Error(JSON.stringify(readBody.error))
    expect(readBody.data.title).toBe('Indisponível')
    expect(readBody.data.description).toBeNull()

    // o admin vê o título real
    const readAdmin = await app.inject({
      method: 'GET',
      url: `/api/v1/events/${eventId}`,
      headers: authHeaders(adminTokens.accessToken)
    })
    const adminBody = readAdmin.json() as ApiResponse<{ title: string }>
    if (!adminBody.success) throw new Error(JSON.stringify(adminBody.error))
    expect(adminBody.data.title).toBe('Consulta médica')

    await app.close()
  })
})