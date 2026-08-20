import type { User } from '@prisma/client'
import { BadRequestError, ConflictError, NotFoundError } from '../../shared/errors/app-error.js'
import { userRepository } from './user-repository.js'
import { passwordService } from '../auth/password-service.js'
import { roleRepository } from '../roles/role-repository.js'
import { permissionService } from '../roles/permission-service.js'

export class UserService {
  async list(organizationId: string, filters: {
    search?: string
    status?: string
    skip: number
    take: number
  }): Promise<{ rows: User[]; total: number }> {
    return userRepository.list(organizationId, filters)
  }

  async getById(organizationId: string, id: string): Promise<User> {
    const user = await userRepository.findById(organizationId, id)
    if (!user) throw new NotFoundError('USER_NOT_FOUND', 'Utilizador não encontrado.')
    return user
  }

  async create(data: {
    organizationId: string
    name: string
    email: string
    password: string
    roleIds?: string[]
  }): Promise<User> {
    const existing = await userRepository.findByEmailInOrg(data.organizationId, data.email)
    if (existing) {
      throw new ConflictError('USER_ALREADY_EXISTS', 'Já existe um utilizador com este e-mail na organização.')
    }
    const passwordHash = await passwordService.hash(data.password)
    return userRepository.create({ ...data, passwordHash })
  }

  async update(
    organizationId: string,
    id: string,
    data: { name?: string; email?: string; password?: string; status?: string },
    actorId: string
  ): Promise<User> {
    const user = await this.getById(organizationId, id)

    if (data.email && data.email !== user.email) {
      const existing = await userRepository.findByEmailInOrg(organizationId, data.email)
      if (existing && existing.id !== id) {
        throw new ConflictError('USER_ALREADY_EXISTS', 'Já existe um utilizador com este e-mail na organização.')
      }
    }

    if (id === actorId && data.status && data.status !== 'ACTIVE') {
      throw new BadRequestError('Não pode desativar a própria conta.')
    }

    const passwordHash = data.password ? await passwordService.hash(data.password) : undefined

    return userRepository.update(id, {
      ...(data.name ? { name: data.name } : {}),
      ...(data.email ? { email: data.email } : {}),
      ...(passwordHash ? { passwordHash } : {}),
      ...(data.status ? { status: data.status as never } : {})
    })
  }

  async delete(organizationId: string, id: string, actorId: string): Promise<void> {
    await this.getById(organizationId, id)
    if (id === actorId) {
      throw new BadRequestError('Não pode eliminar a própria conta.')
    }
    await userRepository.softDelete(id)
    await permissionService.invalidateCache(id)
  }

  async assignRoles(organizationId: string, userId: string, roleIds: string[]): Promise<void> {
    await this.getById(organizationId, userId)
    const roles = await roleRepository.listByOrganization(organizationId)
    const validIds = new Set(roles.map((r) => r.id))
    for (const roleId of roleIds) {
      if (!validIds.has(roleId)) {
        throw new NotFoundError('ROLE_NOT_FOUND', 'Um dos perfis indicados não pertence à organização.')
      }
    }
    await roleRepository.setUserRoles(userId, roleIds)
    await permissionService.invalidateCache(userId)
  }
}

export const userService = new UserService()