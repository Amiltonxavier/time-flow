import type { HistoryAction, Prisma } from '@prisma/client'
import type { Tx } from '../events/event-repository.js'
import { prisma } from '../../config/database.js'

export class EventHistoryService {
  async record(data: {
    tx?: Tx
    organizationId: string
    eventId: string
    actorId?: string | null
    action: HistoryAction
    from?: Prisma.InputJsonValue | null
    to?: Prisma.InputJsonValue | null
    reason?: string | null
  }): Promise<void> {
    const client = data.tx ?? prisma
    await client.eventHistory.create({
      data: {
        organizationId: data.organizationId,
        eventId: data.eventId,
        actorId: data.actorId ?? null,
        action: data.action,
        fromJson: data.from ?? undefined,
        toJson: data.to ?? undefined,
        reason: data.reason ?? null
      }
    })
  }

  async listByEvent(organizationId: string, eventId: string, skip: number, take: number): Promise<{ rows: Array<Record<string, unknown>>; total: number }> {
    const where = { organizationId, eventId }
    const [rows, total] = await Promise.all([
      prisma.eventHistory.findMany({
        where,
        include: { actor: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take
      }),
      prisma.eventHistory.count({ where })
    ])
    return { rows, total }
  }
}

export const eventHistoryService = new EventHistoryService()