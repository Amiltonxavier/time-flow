import { describe, expect, it } from 'vitest'
import type { ApiResponse } from '@timeflow/types'
import { prisma } from '../../src/config/database.js'
import {
  authHeaders,
  createTestApp,
  createUserWithRoles,
  loginAs,
  registerUser,
  seedPermissions
} from '../helpers/test-app.js'

async function seedMemberRole(): Promise<void> {
  const org = await prisma.organization.create({ data: { name: 'Roles Org', slug: `roles-${Date.now()}` } })
  await prisma.role.create({
    data: { organizationId: org.id, name: 'Membro', key: 'MEMBER', isSystem: true }
  })
}

describe('auth — fluxo completo', () => {
  it('regista, autentica, refresca e encerra sessão', async () => {
    await seedMemberRole()
    const app = await createTestApp()

    const registered = await registerUser(app, {
      name: 'Maria Silva',
      email: 'maria@auth.test',
      password: 'senha-segura-123'
    })
    expect(registered.userId).toBeTruthy()
    expect(registered.accessToken).toBeTruthy()

    // /auth/me
    const me = await app.inject({
      method: 'GET',
      url: '/api/v1/auth/me',
      headers: authHeaders(registered.accessToken)
    })
    expect(me.statusCode).toBe(200)
    const meBody = me.json() as ApiResponse<{ email: string }>
    expect(meBody.success).toBe(true)
    if (meBody.success) expect(meBody.data.email).toBe('maria@auth.test')

    // refresh (rotação)
    const refresh = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/refresh',
      payload: { refreshToken: registered.refreshToken }
    })
    expect(refresh.statusCode).toBe(200)
    const refreshBody = refresh.json() as ApiResponse<{ accessToken: string; refreshToken: string }>
    if (!refreshBody.success) throw new Error(JSON.stringify(refreshBody.error))
    expect(refreshBody.data.refreshToken).not.toBe(registered.refreshToken)

    // token antigo reutilizado → sessão revogada (reuso detectado)
    const reuse = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/refresh',
      payload: { refreshToken: registered.refreshToken }
    })
    expect(reuse.statusCode).toBe(401)
    const reuseBody = reuse.json() as ApiResponse<never>
    if (reuseBody.success) throw new Error('esperava falha')
    expect(reuseBody.error.code).toBe('AUTH_SESSION_EXPIRED')

    // logout com o token novo
    const logout = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/logout',
      payload: { refreshToken: refreshBody.data.refreshToken }
    })
    expect(logout.statusCode).toBe(200)

    await app.close()
  })

  it('login retorna as roles associadas ao utilizador', async () => {
    const app = await createTestApp()
    await seedPermissions()
    const org = await prisma.organization.create({ data: { name: 'Login Roles Org', slug: `login-roles-${Date.now()}` } })
    await createUserWithRoles({
      organizationId: org.id,
      name: 'Rui Costa',
      email: 'rui@auth.test',
      password: 'senha-segura-123',
      roleKeys: ['ADMIN', 'MEMBER']
    })

    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: 'rui@auth.test', password: 'senha-segura-123' }
    })
    expect(response.statusCode).toBe(200)
    const body = response.json() as ApiResponse<{ user: { roles?: string[] } }>
    if (!body.success) throw new Error(JSON.stringify(body.error))
    expect([...body.data.user.roles].sort()).toEqual(['ADMIN', 'MEMBER'])

    await app.close()
  })

  it('rejeita credenciais inválidas com AUTH_INVALID_CREDENTIALS', async () => {
    await seedMemberRole()
    const app = await createTestApp()
    await registerUser(app, { name: 'Ana A', email: 'a@auth.test', password: 'senha-segura-123' })

    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: 'a@auth.test', password: 'errada' }
    })
    expect(response.statusCode).toBe(401)
    const body = response.json() as ApiResponse<never>
    if (body.success) throw new Error('esperava falha')
    expect(body.error.code).toBe('AUTH_INVALID_CREDENTIALS')

    await app.close()
  })

  it('forgot-password e reset-password funcionam', async () => {
    await seedMemberRole()
    const app = await createTestApp()
    await registerUser(app, {
      name: 'Bruno B',
      email: 'b@auth.test',
      password: 'senha-segura-123'
    })

    const forgot = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/forgot-password',
      payload: { email: 'b@auth.test' }
    })
    expect(forgot.statusCode).toBe(200)
    const forgotBody = forgot.json() as ApiResponse<{ resetToken?: string }>
    if (!forgotBody.success) throw new Error(JSON.stringify(forgotBody.error))
    expect(forgotBody.data.resetToken).toBeTruthy()

    const reset = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/reset-password',
      payload: { token: forgotBody.data.resetToken, newPassword: 'nova-senha-456' }
    })
    expect(reset.statusCode).toBe(200)

    // nova palavra-passe funciona
    const login = await loginAs(app, 'b@auth.test', 'nova-senha-456')
    expect(login.accessToken).toBeTruthy()

    // token reutilizado é rejeitado
    const resetAgain = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/reset-password',
      payload: { token: forgotBody.data.resetToken, newPassword: 'outra-senha-789' }
    })
    expect(resetAgain.statusCode).toBe(401)

    await app.close()
  })

  it('verify-email confirma o e-mail', async () => {
    await seedMemberRole()
    const app = await createTestApp()
    const registered = await registerUser(app, {
      name: 'Carla C',
      email: 'c@auth.test',
      password: 'senha-segura-123'
    })
    expect(registered.emailVerificationToken).toBeTruthy()

    const verify = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/verify-email',
      payload: { token: registered.emailVerificationToken }
    })
    expect(verify.statusCode).toBe(200)

    const user = await prisma.user.findUnique({ where: { id: registered.userId } })
    expect(user?.emailVerifiedAt).not.toBeNull()

    await app.close()
  })
})