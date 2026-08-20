import type { Location } from '@prisma/client'
import { NotFoundError } from '../../shared/errors/app-error.js'
import { locationRepository } from './location-repository.js'

export class LocationService {
  async list(organizationId: string, filters: {
    search?: string
    type?: string
    skip: number
    take: number
  }): Promise<{ rows: Location[]; total: number }> {
    return locationRepository.list(organizationId, filters)
  }

  async getById(organizationId: string, id: string): Promise<Location> {
    const location = await locationRepository.findById(organizationId, id)
    if (!location) throw new NotFoundError('LOCATION_NOT_FOUND', 'Local não encontrado.')
    return location
  }

  async create(data: {
    organizationId: string
    name: string
    type: string
    address?: string
    capacity?: number
  }): Promise<Location> {
    return locationRepository.create(data)
  }

  async update(
    organizationId: string,
    id: string,
    data: {
      name?: string
      type?: string
      address?: string | null
      capacity?: number | null
      isActive?: boolean
    }
  ): Promise<Location> {
    await this.getById(organizationId, id)
    return locationRepository.update(id, {
      ...(data.name ? { name: data.name } : {}),
      ...(data.type ? { type: data.type as never } : {}),
      ...(data.address !== undefined ? { address: data.address } : {}),
      ...(data.capacity !== undefined ? { capacity: data.capacity } : {}),
      ...(data.isActive !== undefined ? { isActive: data.isActive } : {})
    })
  }

  async delete(organizationId: string, id: string): Promise<void> {
    await this.getById(organizationId, id)
    await locationRepository.softDelete(id)
  }
}

export const locationService = new LocationService()