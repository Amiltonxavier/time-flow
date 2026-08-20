import { Prisma, type PrismaClient, type Session, type User } from '@prisma/client'
import { prisma } from '../../config/database.js'

type Tx = Prisma.TransactionClient | PrismaClient

export interface SessionResult extends Session {
  user: Pick<User, 'id' | 'name' | 'email' | 'organizationId'>
}

export class AuthRepository {
  async findByEmail(organizationId: string, email: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: { organizationId, email, deletedAt: null }
    })
  }

  async findByEmailAnyOrg(email: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: { email, deletedAt: null }
    })
  }

  async findUserById(userId: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: { id: userId, deletedAt: null }
    })
  }

  async createOrganizationWithUser(data: {
    organizationName: string
    slug: string
    name: string
    email: string
    passwordHash: string
    roleId: string
  }): Promise<User> {
    return prisma.$transaction(async (tx) => {
      const organization = await tx.organization.create({
        data: {
          name: data.organizationName,
          slug: data.slug
        }
      })
      const user = await tx.user.create({
        data: {
          organizationId: organization.id,
          name: data.name,
          email: data.email,
          passwordHash: data.passwordHash,
          status: 'ACTIVE'
        }
      })
      await tx.userRole.create({ data: { userId: user.id, roleId: data.roleId } })
      return user
    })
  }

  async updateLastLogin(userId: string): Promise<void> {
    await prisma.user.update({ where: { id: userId }, data: { lastLoginAt: new Date() } })
  }

  async createSession(tx: Tx, data: {
    userId: string
    organizationId: string
    refreshTokenHash: string
    userAgent?: string
    ip?: string
    expiresAt: Date
  }): Promise<Session> {
    return tx.session.create({ data })
  }

  async findSessionByTokenHash(refreshTokenHash: string): Promise<SessionResult | null> {
    return prisma.session.findUnique({
      where: { refreshTokenHash },
      include: {
        user: { select: { id: true, name: true, email: true, organizationId: true } }
      }
    })
  }

  async revokeSession(id: string, replacedById?: string): Promise<void> {
    await prisma.session.update({
      where: { id },
      data: { revokedAt: new Date(), replacedById: replacedById ?? null }
    })
  }

  async revokeAllUserSessions(userId: string): Promise<void> {
    await prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() }
    })
  }

  async createPasswordResetToken(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await prisma.passwordResetToken.create({ data: { userId, tokenHash, expiresAt } })
  }

  async findPasswordResetToken(tokenHash: string): Promise<{ id: string; userId: string; expiresAt: Date; usedAt: Date | null } | null> {
    return prisma.passwordResetToken.findUnique({ where: { tokenHash } })
  }

  async markPasswordResetTokenUsed(id: string): Promise<void> {
    await prisma.passwordResetToken.update({ where: { id }, data: { usedAt: new Date() } })
  }

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    await prisma.user.update({ where: { id: userId }, data: { passwordHash } })
  }

  async createEmailVerificationToken(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await prisma.emailVerificationToken.create({ data: { userId, tokenHash, expiresAt } })
  }

  async findEmailVerificationToken(tokenHash: string): Promise<{ id: string; userId: string; expiresAt: Date; usedAt: Date | null } | null> {
    return prisma.emailVerificationToken.findUnique({ where: { tokenHash } })
  }

  async markEmailVerificationTokenUsed(id: string): Promise<void> {
    await prisma.emailVerificationToken.update({ where: { id }, data: { usedAt: new Date() } })
  }

  async verifyEmail(userId: string): Promise<void> {
    await prisma.user.update({ where: { id: userId }, data: { emailVerifiedAt: new Date() } })
  }
}

export const authRepository = new AuthRepository()