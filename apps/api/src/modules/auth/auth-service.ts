import jwt from 'jsonwebtoken'
import type { AuthTokens, UserStatus } from '@timeflow/types'
import {
  AuthenticationError,
  ConflictError,
  NotFoundError,
  RateLimitError
} from '../../shared/errors/app-error.js'
import { env } from '../../config/env.js'
import { redisService } from '../../infrastructure/redis/redis-service.js'
import { authRepository } from './auth-repository.js'
import { passwordService } from './password-service.js'
import { tokenService } from './token-service.js'
import { prisma } from '../../config/database.js'
import { slugify } from '../../shared/utils/slug.js'
import { roleRepository } from '../roles/role-repository.js'
import { auditService } from '../audit-logs/audit-service.js'

const LOGIN_ATTEMPTS_KEY = (email: string) => `auth:login-attempts:${email.toLowerCase()}`
const MAX_LOGIN_ATTEMPTS = 5
const LOGIN_ATTEMPTS_TTL = 15 * 60

export function parseDuration(duration: string): number {
  const match = duration.match(/^(\d+)([smhd])$/)
  if (!match) return 15 * 60
  const value = Number(match[1])
  switch (match[2]) {
    case 's':
      return value
    case 'm':
      return value * 60
    case 'h':
      return value * 3600
    case 'd':
      return value * 86400
    default:
      return 15 * 60
  }
}

export interface SessionUser {
  id: string
  name: string
  email: string
  organizationId: string
  roles: string[]
  permissions: string[]
}

export interface SignTokenPayload {
  userId: string
  organizationId: string
  email: string
  name: string
}

function signAccessToken(payload: SignTokenPayload): string {
  return jwt.sign(
    { ...payload, type: 'access' },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'], subject: payload.userId }
  )
}

export class AuthService {
  async register(data: {
    name: string
    email: string
    password: string
    organizationName?: string
  }): Promise<{ user: SessionUser; emailVerificationToken?: string }> {
    const existing = await authRepository.findByEmailAnyOrg(data.email)
    if (existing) {
      throw new ConflictError('AUTH_EMAIL_ALREADY_EXISTS', 'Este e-mail já está registado.')
    }

    const passwordHash = await passwordService.hash(data.password)
    const organizationName = data.organizationName ?? `${data.name} — Organização`

    const memberRole = await roleRepository.findSystemRoleByKey('MEMBER')
    if (!memberRole) {
      throw new NotFoundError('ROLE_NOT_FOUND', 'Perfil base MEMBER não configurado. Execute o seed.')
    }

    const user = await authRepository.createOrganizationWithUser({
      organizationName,
      slug: slugify(organizationName),
      name: data.name,
      email: data.email,
      passwordHash,
      roleId: memberRole.id
    })

    let emailVerificationToken: string | undefined
    if (env.NODE_ENV !== 'production') {
      const raw = tokenService.generateOpaqueToken()
      const expiresAt = new Date(Date.now() + 24 * 3600 * 1000)
      await authRepository.createEmailVerificationToken(user.id, tokenService.hashToken(raw), expiresAt)
      emailVerificationToken = raw
    }

    const permissionKeys = await roleRepository.getPermissionKeys(user.id)

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        organizationId: user.organizationId,
        roles: [memberRole.key],
        permissions: permissionKeys
      },
      emailVerificationToken
    }
  }

  async login(
    email: string,
    password: string,
    meta: { ip?: string; userAgent?: string }
  ): Promise<{ user: SessionUser; tokens: AuthTokens }> {
    const attempts = await redisService.increment(LOGIN_ATTEMPTS_KEY(email), LOGIN_ATTEMPTS_TTL)
    if (attempts > MAX_LOGIN_ATTEMPTS) {
      throw new RateLimitError('Demasiadas tentativas de login. Tente novamente em 15 minutos.')
    }

    const user = await authRepository.findByEmailAnyOrg(email)
    if (!user || user.status === ('INACTIVE' as UserStatus) || user.status === ('SUSPENDED' as UserStatus)) {
      throw new AuthenticationError('AUTH_INVALID_CREDENTIALS', 'Credenciais inválidas.')
    }

    const valid = await passwordService.verify(password, user.passwordHash)
    if (!valid) {
      throw new AuthenticationError('AUTH_INVALID_CREDENTIALS', 'Credenciais inválidas.')
    }

    await redisService.delete(LOGIN_ATTEMPTS_KEY(email))
    await authRepository.updateLastLogin(user.id)

    const [roleKeys, permissionKeys] = await Promise.all([
      roleRepository.getUserRoleKeys(user.id),
      roleRepository.getPermissionKeys(user.id)
    ])

    const tokens = await this.issueTokens({
      userId: user.id,
      organizationId: user.organizationId,
      email: user.email,
      name: user.name,
      ip: meta.ip,
      userAgent: meta.userAgent
    })

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        organizationId: user.organizationId,
        roles: roleKeys,
        permissions: permissionKeys
      },
      tokens
    }
  }

  async issueTokens(data: SignTokenPayload & { ip?: string; userAgent?: string }): Promise<AuthTokens> {
    const refreshToken = tokenService.generateRefreshToken()
    const expiresInSeconds = parseDuration(env.REFRESH_TOKEN_EXPIRES_IN)

    await prisma.$transaction(async (tx) => {
      await authRepository.createSession(tx, {
        userId: data.userId,
        organizationId: data.organizationId,
        refreshTokenHash: tokenService.hashToken(refreshToken),
        userAgent: data.userAgent,
        ip: data.ip,
        expiresAt: new Date(Date.now() + expiresInSeconds * 1000)
      })
    })

    await redisService.setEx(`session:active:${data.userId}`, expiresInSeconds, '1')

    return {
      accessToken: signAccessToken(data),
      refreshToken,
      expiresIn: expiresInSeconds
    }
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const tokenHash = tokenService.hashToken(refreshToken)
    const session = await authRepository.findSessionByTokenHash(tokenHash)

    if (!session) {
      throw new AuthenticationError('AUTH_SESSION_EXPIRED', 'Sessão inválida ou expirada.')
    }

    // Reutilização de token já revogado → revogar toda a cadeia de sessões
    if (session.revokedAt !== null) {
      await authRepository.revokeAllUserSessions(session.userId)
      await redisService.delete(`session:active:${session.userId}`)
      throw new AuthenticationError('AUTH_SESSION_EXPIRED', 'Sessão revogada. Autentique-se novamente.')
    }

    if (session.expiresAt < new Date()) {
      throw new AuthenticationError('AUTH_SESSION_EXPIRED', 'Sessão expirada.')
    }

    const newTokens = await this.issueTokens({
      userId: session.user.id,
      organizationId: session.user.organizationId,
      email: session.user.email,
      name: session.user.name
    })

    const replacedSession = await prisma.session.findFirst({
      where: { refreshTokenHash: tokenService.hashToken(newTokens.refreshToken) }
    })

    await authRepository.revokeSession(session.id, replacedSession?.id)
    return newTokens
  }

  async logout(refreshToken: string): Promise<void> {
    const session = await authRepository.findSessionByTokenHash(tokenService.hashToken(refreshToken))
    if (session && session.revokedAt === null) {
      await authRepository.revokeSession(session.id)
    }
  }

  async logoutAll(userId: string): Promise<void> {
    await authRepository.revokeAllUserSessions(userId)
    await redisService.delete(`session:active:${userId}`)
  }

  async forgotPassword(email: string): Promise<{ resetToken?: string }> {
    const user = await authRepository.findByEmailAnyOrg(email)
    if (!user) {
      // Resposta uniforme para não revelar a existência do e-mail
      return {}
    }

    const raw = tokenService.generateOpaqueToken()
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000)
    await authRepository.createPasswordResetToken(user.id, tokenService.hashToken(raw), expiresAt)
    await redisService.setEx(`auth:reset:${user.id}`, 30 * 60, raw)

    return env.NODE_ENV !== 'production' ? { resetToken: raw } : {}
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const record = await authRepository.findPasswordResetToken(tokenService.hashToken(token))
    if (!record || record.usedAt !== null || record.expiresAt < new Date()) {
      throw new AuthenticationError('AUTH_INVALID_TOKEN', 'Token inválido ou expirado.')
    }

    const passwordHash = await passwordService.hash(newPassword)
    await prisma.$transaction(async (tx) => {
      await authRepository.markPasswordResetTokenUsed(record.id)
      await authRepository.updatePassword(record.userId, passwordHash)
      await tx.session.updateMany({ where: { userId: record.userId, revokedAt: null }, data: { revokedAt: new Date() } })
    })

    await auditService.record({
      actorId: record.userId,
      organizationId: (await authRepository.findUserById(record.userId))?.organizationId ?? '',
      action: 'PASSWORD_RESET',
      resource: 'User',
      resourceId: record.userId
    })
  }

  async verifyEmail(token: string): Promise<void> {
    const record = await authRepository.findEmailVerificationToken(tokenService.hashToken(token))
    if (!record || record.usedAt !== null || record.expiresAt < new Date()) {
      throw new AuthenticationError('AUTH_INVALID_TOKEN', 'Token inválido ou expirado.')
    }
    await prisma.$transaction(async (_tx) => {
      await authRepository.markEmailVerificationTokenUsed(record.id)
      await authRepository.verifyEmail(record.userId)
    })
  }
}

export const authService = new AuthService()