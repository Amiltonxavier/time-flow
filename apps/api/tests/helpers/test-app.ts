import type { FastifyInstance, LightMyRequestResponse } from 'fastify'
import type { ApiResponse } from '@timeflow/types'
import { buildApp } from '../../src/app/app.js'
import { prisma } from '../../src/config/database.js'
import { passwordService } from '../../src/modules/auth/password-service.js'
import { ROLE_PERMISSIONS } from './seed-roles.js'

export async function createTestApp(): Promise<FastifyInstance> {
  return buildApp({ logger: false })
}

export async function seedPermissions(): Promise<void> {
  const definitions = Object.values(ROLE_PERMISSIONS)
    .flat()
    .filter((key, index, all) => all.indexOf(key) === index)
  for (const key of definitions) {
    await prisma.permission.upsert({
      where: { key },
      update: {},
      create: { key, name: key, module: 'test', category: 'test' }
    })
  }
}

export async function seedRole(organizationId: string, key: string): Promise<string> {
  const role = await prisma.role.create({
    data: { organizationId, name: key, key, isSystem: true }
  })
  const permissions = await prisma.permission.findMany({ where: { key: { in: ROLE_PERMISSIONS[key as keyof typeof ROLE_PERMISSIONS] ?? [] } } })
  await prisma.rolePermission.createMany({
    data: permissions.map((p) => ({ roleId: role.id, permissionId: p.id }))
  })
  return role.id
}

export async function createUserWithRoles(data: {
  organizationId: string
  name: string
  email: string
  password: string
  roleKeys: string[]
}): Promise<{ id: string; passwordHash: string }> {
  const passwordHash = await passwordService.hash(data.password)
  const user = await prisma.user.create({
    data: {
      organizationId: data.organizationId,
      name: data.name,
      email: data.email,
      passwordHash,
      status: 'ACTIVE',
      emailVerifiedAt: new Date()
    }
  })
  for (const roleKey of data.roleKeys) {
    const roleId = await seedRole(data.organizationId, roleKey)
    await prisma.userRole.create({ data: { userId: user.id, roleId } })
  }
  return { id: user.id, passwordHash }
}

export async function grantPermissions(userId: string, organizationId: string, keys: string[], roleKey?: string): Promise<void> {
  const permissions = await prisma.permission.findMany({ where: { key: { in: keys } } })
  const role = await prisma.role.create({
    data: { organizationId, name: roleKey ?? `grant-${Date.now()}`, key: roleKey ?? `GRANT_${Date.now()}` }
  })
  await prisma.rolePermission.createMany({
    data: permissions.map((p) => ({ roleId: role.id, permissionId: p.id }))
  })
  await prisma.userRole.create({ data: { userId, roleId: role.id } })
}

export async function loginAs(app: FastifyInstance, email: string, password: string): Promise<{ accessToken: string; refreshToken: string }> {
  const response = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/login',
    payload: { email, password }
  })
  const body = response.json() as ApiResponse<{ tokens: { accessToken: string; refreshToken: string } }>
  if (!body.success) {
    throw new Error(`login falhou: ${JSON.stringify(body.error)}`)
  }
  return body.data.tokens
}

export function authHeaders(accessToken: string): Record<string, string> {
  return { authorization: `Bearer ${accessToken}` }
}

export async function registerUser(app: FastifyInstance, data: {
  name: string
  email: string
  password: string
  organizationName?: string
}): Promise<{ userId: string; organizationId: string; accessToken: string; refreshToken: string; emailVerificationToken?: string }> {
  const response = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/register',
    payload: data
  })
  const body = response.json() as ApiResponse<{
    user: { id: string; organizationId: string }
    emailVerificationToken?: string
  }>
  if (!body.success) {
    throw new Error(`register falhou: ${JSON.stringify(body.error)}`)
  }
  const tokens = await loginAs(app, data.email, data.password)
  return {
    userId: body.data.user.id,
    organizationId: body.data.user.organizationId,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    emailVerificationToken: body.data.emailVerificationToken
  }
}

export async function createPerson(app: FastifyInstance, token: string, name = 'Dr. João Manuel'): Promise<string> {
  const response = await app.inject({
    method: 'POST',
    url: '/api/v1/people',
    headers: authHeaders(token),
    payload: { name, title: 'Director Geral', timezone: 'Europe/Lisbon' }
  })
  const body = response.json() as ApiResponse<{ id: string }>
  if (!body.success) throw new Error(`createPerson falhou: ${JSON.stringify(body.error)}`)
  return body.data.id
}

export async function createCalendar(
  app: FastifyInstance,
  token: string,
  personId: string,
  name = 'Agenda institucional'
): Promise<string> {
  const response = await app.inject({
    method: 'POST',
    url: '/api/v1/calendars',
    headers: authHeaders(token),
    payload: { personId, name, type: 'INSTITUTIONAL', timezone: 'Europe/Lisbon' }
  })
  const body = response.json() as ApiResponse<{ id: string }>
  if (!body.success) throw new Error(`createCalendar falhou: ${JSON.stringify(body.error)}`)
  return body.data.id
}

export function futureISO(hoursFromNow: number, minutes = 0): string {
  return new Date(Date.now() + hoursFromNow * 3600_000 + minutes * 60_000).toISOString()
}

export type { LightMyRequestResponse }