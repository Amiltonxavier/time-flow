import { prisma } from '../../config/database.js'

export class HealthService {
  async checkDatabase(): Promise<boolean> {
    try {
      await prisma.$queryRaw`SELECT 1`
      return true
    } catch {
      return false
    }
  }
}

export const healthService = new HealthService()