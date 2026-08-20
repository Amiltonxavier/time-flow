import type { Participant, Prisma } from '@prisma/client'
import { prisma } from '../../config/database.js'

export class ParticipantRepository {
  async listByEvent(organizationId: string, eventId: string): Promise<Participant[]> {
    return prisma.participant.findMany({
      where: { organizationId, eventId },
      include: { person: { select: { id: true, name: true, title: true } } },
      orderBy: { createdAt: 'asc' }
    })
  }

  async findById(organizationId: string, id: string): Promise<Participant | null> {
    return prisma.participant.findFirst({ where: { id, organizationId } })
  }

  async findByPerson(organizationId: string, eventId: string, personId: string): Promise<Participant | null> {
    return prisma.participant.findFirst({ where: { organizationId, eventId, personId } })
  }

  async findByEmail(organizationId: string, eventId: string, email: string): Promise<Participant | null> {
    return prisma.participant.findFirst({ where: { organizationId, eventId, email } })
  }

  async create(data: {
    organizationId: string
    eventId: string
    personId?: string
    name?: string
    email?: string
    type: string
    role?: string
    status: string
  }): Promise<Participant> {
    return prisma.participant.create({
      data: {
        organizationId: data.organizationId,
        eventId: data.eventId,
        personId: data.personId ?? null,
        name: data.name ?? null,
        email: data.email ?? null,
        type: data.type as never,
        role: data.role ?? null,
        status: data.status as never
      }
    })
  }

  async update(id: string, data: Prisma.ParticipantUpdateInput): Promise<Participant> {
    return prisma.participant.update({ where: { id }, data })
  }

  async delete(id: string): Promise<void> {
    await prisma.participant.delete({ where: { id } })
  }
}

export const participantRepository = new ParticipantRepository()