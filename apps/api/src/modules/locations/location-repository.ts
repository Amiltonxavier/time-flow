import type { Location, Prisma } from '@prisma/client'
import { prisma } from '../../config/database.js'

export class LocationRepository {
  async list(organizationId: string, filters: {
    search?: string
    type?: string
    skip: number
    take: number
  }): Promise<{ rows: Location[]; total: number }> {
    const where: Prisma.LocationWhereInput = {
      organizationId,
      deletedAt: null,
      ...(filters.search ? { name: { contains: filters.search, mode: 'insensitive' } } : {}),
      ...(filters.type ? { type: filters.type as Prisma.LocationWhereInput['type'] } : {})
    }
    const [rows, total] = await Promise.all([
      prisma.location.findMany({
        where,
        orderBy: { name: 'asc' },
        skip: filters.skip,
        take: filters.take
      }),
      prisma.location.count({ where })
    ])
    return { rows, total }
  }

  async findById(organizationId: string, id: string): Promise<Location | null> {
    return prisma.location.findFirst({ where: { id, organizationId, deletedAt: null } })
  }

  async create(data: {
    organizationId: string
    name: string
    type: string
    address?: string
    capacity?: number
  }): Promise<Location> {
    return prisma.location.create({
      data: {
        organizationId: data.organizationId,
        name: data.name,
        type: data.type as never,
        address: data.address ?? null,
        capacity: data.capacity ?? null
      }
    })
  }

  async update(id: string, data: Prisma.LocationUpdateInput): Promise<Location> {
    return prisma.location.update({ where: { id }, data })
  }

  async softDelete(id: string): Promise<void> {
    await prisma.location.update({ where: { id }, data: { deletedAt: new Date(), isActive: false } })
  }
}

export const locationRepository = new LocationRepository()