import type { Prisma } from '@prisma/client'
import { prisma } from '../../config/database.js'

export interface AuditRecordData {
  organizationId: string
  actorId?: string | null
  action: string
  resource: string
  resourceId?: string | null
  metadata?: Prisma.InputJsonValue | null
  ip?: string | null
  userAgent?: string | null
}

export class AuditRepository {
  async create(data: AuditRecordData): Promise<void> {
    await prisma.auditLog.create({
      data: {
        organizationId: data.organizationId,
        actorId: data.actorId ?? null,
        action: data.action,
        resource: data.resource,
        resourceId: data.resourceId ?? null,
        metadata: data.metadata ?? undefined,
        ip: data.ip ?? null,
        userAgent: data.userAgent ?? null
      }
    })
  }

  async list(organizationId: string, filters: {
    action?: string
    resource?: string
    skip: number
    take: number
  }): Promise<{ rows: Array<Record<string, unknown>>; total: number }> {
    const where = {
      organizationId,
      ...(filters.action ? { action: filters.action } : {}),
      ...(filters.resource ? { resource: filters.resource } : {})
    }
    const [rows, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: { actor: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        skip: filters.skip,
        take: filters.take
      }),
      prisma.auditLog.count({ where })
    ])
    return { rows, total }
  }
}

export const auditRepository = new AuditRepository()