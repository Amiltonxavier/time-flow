import type { MeetingRequest, Prisma } from '@prisma/client'
import { prisma } from '../../config/database.js'

export class MeetingRequestRepository {
  async list(organizationId: string, filters: {
    status?: string
    calendarId?: string
    skip: number
    take: number
  }): Promise<{ rows: MeetingRequest[]; total: number }> {
    const where: Prisma.MeetingRequestWhereInput = {
      organizationId,
      ...(filters.status ? { status: filters.status as Prisma.MeetingRequestWhereInput['status'] } : {}),
      ...(filters.calendarId ? { calendarId: filters.calendarId } : {})
    }
    const [rows, total] = await Promise.all([
      prisma.meetingRequest.findMany({
        where,
        include: {
          requester: { select: { id: true, name: true, email: true } },
          calendar: { include: { person: { select: { id: true, name: true, title: true } } } },
          event: { select: { id: true, title: true, status: true, startAt: true, endAt: true } }
        },
        orderBy: { createdAt: 'desc' },
        skip: filters.skip,
        take: filters.take
      }),
      prisma.meetingRequest.count({ where })
    ])
    return { rows, total }
  }

  async findById(organizationId: string, id: string): Promise<MeetingRequest | null> {
    return prisma.meetingRequest.findFirst({
      where: { id, organizationId },
      include: {
        requester: { select: { id: true, name: true, email: true } },
        calendar: { include: { person: { select: { id: true, name: true, title: true } } } },
        event: { select: { id: true, title: true, status: true, startAt: true, endAt: true } }
      }
    })
  }

  async create(data: {
    organizationId: string
    requesterId: string
    calendarId: string
    title: string
    description?: string
    requestedStartAt: Date
    requestedEndAt: Date
    suggestedSlots?: Prisma.InputJsonValue
    expiresAt?: Date
  }): Promise<MeetingRequest> {
    return prisma.meetingRequest.create({ data })
  }

  async updateStatus(id: string, status: string, extra?: {
    decisionReason?: string
    decidedBy?: string
    decidedAt?: Date
    eventId?: string
  }, tx?: Prisma.TransactionClient): Promise<void> {
    const client = tx ?? prisma
    await client.meetingRequest.update({
      where: { id },
      data: {
        status: status as never,
        ...(extra?.decisionReason !== undefined ? { decisionReason: extra.decisionReason } : {}),
        ...(extra?.decidedBy ? { decidedBy: extra.decidedBy } : {}),
        ...(extra?.decidedAt ? { decidedAt: extra.decidedAt } : {}),
        ...(extra?.eventId ? { eventId: extra.eventId } : {})
      }
    })
  }

  async reschedule(id: string, requestedStartAt: Date, requestedEndAt: Date, suggestedSlots?: Prisma.InputJsonValue): Promise<void> {
    await prisma.meetingRequest.update({
      where: { id },
      data: { requestedStartAt, requestedEndAt, suggestedSlots: suggestedSlots ?? undefined }
    })
  }

  /** Marca como EXPIRED os pedidos PENDING com expiresAt no passado. */
  async expirePending(): Promise<void> {
    await prisma.meetingRequest.updateMany({
      where: { status: 'PENDING', expiresAt: { not: null, lt: new Date() } },
      data: { status: 'EXPIRED' }
    })
  }
}

export const meetingRequestRepository = new MeetingRequestRepository()