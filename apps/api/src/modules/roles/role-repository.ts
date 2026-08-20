import type { Permission, Role } from '@prisma/client'
import { prisma } from '../../config/database.js'

export class RoleRepository {
  async findSystemRoleByKey(key: string, organizationId?: string): Promise<Role | null> {
    return prisma.role.findFirst({
      where: { key, isSystem: true, ...(organizationId ? { organizationId } : {}) }
    })
  }

  async listByOrganization(organizationId: string): Promise<Array<Role & { _count: { users: number } }>> {
    return prisma.role.findMany({
      where: { organizationId },
      include: { _count: { select: { users: true } } },
      orderBy: { name: 'asc' }
    })
  }

  async findById(organizationId: string, id: string): Promise<Role | null> {
    return prisma.role.findFirst({ where: { id, organizationId } })
  }

  async create(data: {
    organizationId: string
    name: string
    key: string
    description?: string
    permissionKeys: string[]
  }): Promise<Role> {
    return prisma.$transaction(async (tx) => {
      const role = await tx.role.create({
        data: {
          organizationId: data.organizationId,
          name: data.name,
          key: data.key,
          description: data.description,
          isSystem: false
        }
      })
      await this.assignPermissions(tx, role.id, data.permissionKeys)
      return role
    })
  }

  async assignPermissions(tx: Parameters<typeof prisma.$transaction>[0] extends never ? never : any, roleId: string, permissionKeys: string[]): Promise<void> {
    await tx.rolePermission.deleteMany({ where: { roleId } })
    if (permissionKeys.length > 0) {
      const permissions = await tx.permission.findMany({ where: { key: { in: permissionKeys } } })
      await tx.rolePermission.createMany({
        data: permissions.map((p: Permission) => ({ roleId, permissionId: p.id })),
        skipDuplicates: true
      })
    }
  }

  async getPermissionKeys(userId: string): Promise<string[]> {
    const rows = await prisma.userRole.findMany({
      where: { userId },
      select: {
        role: {
          select: { permissions: { select: { permission: { select: { key: true } } } } }
        }
      }
    })
    return [...new Set(rows.flatMap((r) => r.role.permissions.map((p) => p.permission.key)))]
  }

  async setUserRoles(userId: string, roleIds: string[]): Promise<void> {
    await prisma.$transaction(async (tx) => {
      await tx.userRole.deleteMany({ where: { userId } })
      if (roleIds.length > 0) {
        await tx.userRole.createMany({ data: roleIds.map((roleId) => ({ userId, roleId })) })
      }
    })
  }

  async getUserRoleKeys(userId: string): Promise<string[]> {
    const rows = await prisma.userRole.findMany({
      where: { userId },
      select: { role: { select: { key: true } } }
    })
    return rows.map((r) => r.role.key)
  }
}

export const roleRepository = new RoleRepository()