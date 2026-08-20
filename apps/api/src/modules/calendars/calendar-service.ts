import type { Calendar, Prisma } from '@prisma/client'
import { AuthorizationError, NotFoundError } from '../../shared/errors/app-error.js'
import { calendarRepository } from './calendar-repository.js'
import { personRepository } from '../people/person-repository.js'
import { permissionService } from '../roles/permission-service.js'

export class CalendarService {
  async list(organizationId: string, filters: {
    personId?: string
    status?: string
    skip: number
    take: number
  }): Promise<{ rows: Calendar[]; total: number }> {
    return calendarRepository.list(organizationId, filters)
  }

  async getById(organizationId: string, id: string): Promise<Calendar> {
    const calendar = await calendarRepository.findById(organizationId, id)
    if (!calendar) throw new NotFoundError('CALENDAR_NOT_FOUND', 'Agenda não encontrada.')
    return calendar
  }

  async create(data: {
    organizationId: string
    personId: string
    name: string
    type: string
    timezone: string
    color?: string
    isDefault?: boolean
    settings?: Record<string, unknown>
  }): Promise<Calendar> {
    const person = await personRepository.findById(data.organizationId, data.personId)
    if (!person) throw new NotFoundError('NOT_FOUND', 'Pessoa não encontrada.')

    return calendarRepository.create({
      organizationId: data.organizationId,
      personId: data.personId,
      name: data.name,
      type: data.type as never,
      timezone: data.timezone,
      color: data.color ?? null,
      isDefault: data.isDefault ?? false,
      settings: data.settings as Prisma.InputJsonValue | undefined
    })
  }

  async update(
    organizationId: string,
    id: string,
    actorId: string,
    data: {
      name?: string
      type?: string
      timezone?: string
      color?: string
      isDefault?: boolean
      status?: string
      settings?: Record<string, unknown>
    }
  ): Promise<Calendar> {
    await this.getById(organizationId, id)

    const isSuperAdmin = await permissionService.isSuperAdmin(actorId)
    const scope = await calendarRepository.getAccessScope(id, actorId)
    if (!isSuperAdmin && scope !== 'write') {
      throw new AuthorizationError('Sem permissão de escrita nesta agenda.')
    }

    return calendarRepository.update(id, {
      ...(data.name ? { name: data.name } : {}),
      ...(data.type ? { type: data.type as never } : {}),
      ...(data.timezone ? { timezone: data.timezone } : {}),
      ...(data.color !== undefined ? { color: data.color ?? null } : {}),
      ...(data.isDefault !== undefined ? { isDefault: data.isDefault } : {}),
      ...(data.status ? { status: data.status as never } : {}),
      ...(data.settings !== undefined ? { settings: data.settings as Prisma.InputJsonValue } : {})
    })
  }

  async delete(organizationId: string, id: string, actorId: string): Promise<void> {
    await this.getById(organizationId, id)
    const isSuperAdmin = await permissionService.isSuperAdmin(actorId)
    const scope = await calendarRepository.getAccessScope(id, actorId)
    if (!isSuperAdmin && scope !== 'write') {
      throw new AuthorizationError('Sem permissão de escrita nesta agenda.')
    }
    await calendarRepository.softDelete(id)
  }

  async grantAccess(organizationId: string, calendarId: string, data: {
    userId: string
    scope: string
    grantedBy?: string
  }): Promise<void> {
    await this.getById(organizationId, calendarId)
    await calendarRepository.grantAccess({
      calendarId,
      userId: data.userId,
      scope: data.scope,
      grantedBy: data.grantedBy
    })
  }

  async revokeAccess(organizationId: string, calendarId: string, userId: string): Promise<void> {
    await this.getById(organizationId, calendarId)
    await calendarRepository.revokeAccess(calendarId, userId)
  }

  async setWorkingHours(organizationId: string, calendarId: string, entries: Array<{
    dayOfWeek: number
    startMinutes: number
    endMinutes: number
  }>): Promise<void> {
    await this.getById(organizationId, calendarId)
    await calendarRepository.replaceWorkingHours(calendarId, organizationId, entries)
  }

  async listWorkingHours(organizationId: string, calendarId: string) {
    await this.getById(organizationId, calendarId)
    return calendarRepository.listWorkingHours(calendarId)
  }
}

export const calendarService = new CalendarService()