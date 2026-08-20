import type { Prisma, User } from '@prisma/client'
import { prisma } from '../../config/database.js'

export class UserRepository {
  async list(organizationId: string, filters: {
    search?: string
    status?: string
    skip: number
    take: number
  }): Promise<{ rows: User[]; total: number }> {
    const where: Prisma.UserWhereInput = {
      organizationId,
      deletedAt: null,
      ...(filters.search
        ? { OR: [{ name: { contains: filters.search, mode: 'insensitive' } }, { email: { contains: filters.search, mode: 'insensitive' } }] }
        : {}),
      ...(filters.status ? { status: filters.status as Prisma.UserWhereInput['status'] } : {})
    }
    const [rows, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          status: true,
          emailVerifiedAt: true,
          lastLoginAt: true,
          createdAt: true,
          updatedAt: true,
          roles: { select: { role: { select: { id: true, name: true, key: true } } } }
        },
        orderBy: { createdAt: 'asc' },
        skip: filters.skip,
        take: filters.take
      }),
      prisma.user.count({ where })
    ])
    return { rows: rows as unknown as User[], total }
  }

  async findById(organizationId: string, id: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { roles: { select: { role: { select: { id: true, name: true, key: true } } } } }
    })
  }

  async findByEmailInOrg(organizationId: string, email: string): Promise<User | null> {
    return prisma.user.findFirst({ where: { organizationId, email, deletedAt: null } })
  }

  async create(data: {
    organizationId: string
    name: string
    email: string
    passwordHash: string
    roleIds?: string[]
  }): Promise<User> {
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          organizationId: data.organizationId,
          name: data.name,
          email: data.email,
          passwordHash: data.passwordHash,
          status: 'ACTIVE'
        }
      })
      if (data.roleIds && data.roleIds.length > 0) {
        await tx.userRole.createMany({
          data: data.roleIds.map((roleId) => ({ userId: user.id, roleId }))
        })
      }
      return user
    })
  }

  async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return prisma.user.update({ where: { id }, data })
  }

  async softDelete(id: string): Promise<void> {
    await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'INACTIVE' }
    })
  }

  async countActive(organizationId: string): Promise<number> {
    return prisma.user.count({ where: { organizationId, deletedAt: null, status: 'ACTIVE' } })
  }
}

export const userRepository = new UserRepository()