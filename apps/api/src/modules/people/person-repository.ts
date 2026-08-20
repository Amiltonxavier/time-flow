import type { Prisma, Person } from '@prisma/client'
import { prisma } from '../../config/database.js'

export class PersonRepository {
  async list(organizationId: string, filters: {
    search?: string
    status?: string
    skip: number
    take: number
  }): Promise<{ rows: Person[]; total: number }> {
    const where: Prisma.PersonWhereInput = {
      organizationId,
      deletedAt: null,
      ...(filters.search
        ? { OR: [{ name: { contains: filters.search, mode: 'insensitive' } }, { title: { contains: filters.search, mode: 'insensitive' } }] }
        : {}),
      ...(filters.status ? { status: filters.status as Prisma.PersonWhereInput['status'] } : {})
    }
    const [rows, total] = await Promise.all([
      prisma.person.findMany({
        where,
        select: {
          id: true,
          name: true,
          title: true,
          email: true,
          phone: true,
          timezone: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          calendars: { select: { id: true, name: true, type: true, status: true } }
        },
        orderBy: { name: 'asc' },
        skip: filters.skip,
        take: filters.take
      }),
      prisma.person.count({ where })
    ])
    return { rows: rows as unknown as Person[], total }
  }

  async findById(organizationId: string, id: string): Promise<Person | null> {
    return prisma.person.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { calendars: { select: { id: true, name: true, type: true, status: true, isDefault: true } } }
    })
  }

  async create(data: {
    organizationId: string
    name: string
    title?: string
    email?: string
    phone?: string
    timezone?: string
    createdBy?: string
  }): Promise<Person> {
    return prisma.person.create({
      data: {
        organizationId: data.organizationId,
        name: data.name,
        title: data.title ?? null,
        email: data.email ?? null,
        phone: data.phone ?? null,
        timezone: data.timezone ?? 'UTC',
        status: 'ACTIVE',
        createdBy: data.createdBy ?? null
      }
    })
  }

  async update(id: string, data: Prisma.PersonUpdateInput): Promise<Person> {
    return prisma.person.update({ where: { id }, data })
  }

  async softDelete(id: string): Promise<void> {
    await prisma.person.update({ where: { id }, data: { deletedAt: new Date(), status: 'INACTIVE' } })
  }

  async countActiveCalendars(id: string): Promise<number> {
    return prisma.calendar.count({ where: { personId: id, deletedAt: null, status: 'ACTIVE' } })
  }
}

export const personRepository = new PersonRepository()