import type { Prisma, Calendar, WorkingHours } from '@prisma/client'
import { prisma } from '../../config/database.js'

export class CalendarRepository {
  async list(organizationId: string, filters: {
    personId?: string
    status?: string
    skip: number
    take: number
  }): Promise<{ rows: Calendar[]; total: number }> {
    const where: Prisma.CalendarWhereInput = {
      organizationId,
      deletedAt: null,
      ...(filters.personId ? { personId: filters.personId } : {}),
      ...(filters.status ? { status: filters.status as Prisma.CalendarWhereInput['status'] } : {})
    }
    const [rows, total] = await Promise.all([
      prisma.calendar.findMany({
        where,
        include: {
          person: { select: { id: true, name: true, title: true } },
          _count: { select: { events: true, accesses: true } }
        },
        orderBy: { createdAt: 'asc' },
        skip: filters.skip,
        take: filters.take
      }),
      prisma.calendar.count({ where })
    ])
    return { rows, total }
  }

  async findById(organizationId: string, id: string): Promise<Calendar | null> {
    return prisma.calendar.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        person: { select: { id: true, name: true, title: true } },
        accesses: { include: { user: { select: { id: true, name: true, email: true } } } }
      }
    })
  }

  async findCalendarsByPerson(organizationId: string, personId: string): Promise<Calendar[]> {
    return prisma.calendar.findMany({
      where: { organizationId, personId, deletedAt: null }
    })
  }

  async create(data: Prisma.CalendarUncheckedCreateInput): Promise<Calendar> {
    return prisma.calendar.create({ data })
  }

  async update(id: string, data: Prisma.CalendarUpdateInput): Promise<Calendar> {
    return prisma.calendar.update({ where: { id }, data })
  }

  async softDelete(id: string): Promise<void> {
    await prisma.calendar.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'ARCHIVED' }
    })
  }

  async grantAccess(data: { calendarId: string; userId: string; scope: string; grantedBy?: string }): Promise<void> {
    await prisma.calendarAccess.upsert({
      where: { calendarId_userId: { calendarId: data.calendarId, userId: data.userId } },
      create: { ...data, grantedBy: data.grantedBy ?? null },
      update: { scope: data.scope, grantedBy: data.grantedBy ?? null }
    })
  }

  async revokeAccess(calendarId: string, userId: string): Promise<void> {
    await prisma.calendarAccess.deleteMany({ where: { calendarId, userId } })
  }

  async getAccessScope(calendarId: string, userId: string): Promise<string | null> {
    const access = await prisma.calendarAccess.findUnique({
      where: { calendarId_userId: { calendarId, userId } }
    })
    return access?.scope ?? null
  }

  async replaceWorkingHours(calendarId: string, organizationId: string, entries: Array<{
    dayOfWeek: number
    startMinutes: number
    endMinutes: number
  }>): Promise<void> {
    await prisma.$transaction(async (tx) => {
      await tx.workingHours.deleteMany({ where: { calendarId } })
      if (entries.length > 0) {
        await tx.workingHours.createMany({
          data: entries.map((e) => ({ ...e, calendarId, organizationId }))
        })
      }
    })
  }

  async listWorkingHours(calendarId: string): Promise<WorkingHours[]> {
    return prisma.workingHours.findMany({ where: { calendarId }, orderBy: { dayOfWeek: 'asc' } })
  }
}

export const calendarRepository = new CalendarRepository()