import type { Person } from '@prisma/client'
import { BadRequestError, NotFoundError } from '../../shared/errors/app-error.js'
import { personRepository } from './person-repository.js'

export class PersonService {
  async list(organizationId: string, filters: {
    search?: string
    status?: string
    skip: number
    take: number
  }): Promise<{ rows: Person[]; total: number }> {
    return personRepository.list(organizationId, filters)
  }

  async getById(organizationId: string, id: string): Promise<Person> {
    const person = await personRepository.findById(organizationId, id)
    if (!person) throw new NotFoundError('NOT_FOUND', 'Pessoa não encontrada.')
    return person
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
    return personRepository.create(data)
  }

  async update(
    organizationId: string,
    id: string,
    data: {
      name?: string
      title?: string
      email?: string
      phone?: string
      timezone?: string
      status?: string
    }
  ): Promise<Person> {
    await this.getById(organizationId, id)
    return personRepository.update(id, {
      ...(data.name ? { name: data.name } : {}),
      ...(data.title !== undefined ? { title: data.title ?? null } : {}),
      ...(data.email !== undefined ? { email: data.email ?? null } : {}),
      ...(data.phone !== undefined ? { phone: data.phone ?? null } : {}),
      ...(data.timezone ? { timezone: data.timezone } : {}),
      ...(data.status ? { status: data.status as never } : {})
    })
  }

  async delete(organizationId: string, id: string): Promise<void> {
    await this.getById(organizationId, id)
    const activeCalendars = await personRepository.countActiveCalendars(id)
    if (activeCalendars > 0) {
      throw new BadRequestError('Não é possível eliminar uma pessoa com agendas ativas.')
    }
    await personRepository.softDelete(id)
  }
}

export const personService = new PersonService()