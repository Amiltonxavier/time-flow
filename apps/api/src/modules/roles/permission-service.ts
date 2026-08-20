import { redisService } from '../../infrastructure/redis/redis-service.js'
import { roleRepository } from './role-repository.js'

const CACHE_TTL = 300
const cacheKey = (userId: string) => `permissions:${userId}`

export class PermissionService {
  async hasPermission(userId: string, permissionKey: string): Promise<boolean> {
    const cached = await redisService.get(cacheKey(userId))
    if (cached !== null) {
      return cached.split(',').includes(permissionKey)
    }

    const keys = await roleRepository.getPermissionKeys(userId)
    await redisService.setEx(cacheKey(userId), CACHE_TTL, keys.join(','))

    return keys.includes(permissionKey)
  }

  async isSuperAdmin(userId: string): Promise<boolean> {
    const keys = await roleRepository.getUserRoleKeys(userId)
    return keys.includes('SUPER_ADMIN')
  }

  async invalidateCache(userId: string): Promise<void> {
    await redisService.delete(cacheKey(userId))
  }
}

export const permissionService = new PermissionService()